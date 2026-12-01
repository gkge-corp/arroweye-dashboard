import { GState, jsPDF } from "jspdf";

import {
  formatEpkValue,
  readEpkStats,
  type ArtistEpk,
  type EpkStat,
} from "./artist-epk";
import type { EpkFonts } from "./load-epk-fonts";

// US Letter, landscape, in points: the size of the reference EPK.
const W = 792;
const H = 612;

const WHITE: [number, number, number] = [255, 255, 255];
const MUTED: [number, number, number] = [150, 150, 150];
const PILL_FILL: [number, number, number] = [38, 38, 38];
const PILL_STROKE: [number, number, number] = [70, 70, 70];

const PILL_HEIGHT = 22;
const PILL_PADDING = 16;
const PILL_GAP = 10;
const BIO_WIDTH = 540;
const BIO_MAX_LINES = 22;

// The stat cards' bars are decoration, as in the reference design, not a data series.
const BAR_PATTERN = [
  0.55, 0.5, 0.45, 0.6, 0.52, 0.7, 0.66, 0.62, 0.58, 0.6, 0.54, 0.5, 0.46,
  0.48, 0.44, 0.5, 0.56, 0.6, 0.64, 0.58, 0.52, 0.5, 0.56, 0.62, 0.7, 0.8,
];

interface Ctx {
  doc: jsPDF;
  fonts: EpkFonts;
}

const fillPage = ({ doc }: Ctx, color: [number, number, number] = [0, 0, 0]) => {
  doc.setFillColor(...color);
  doc.rect(0, 0, W, H, "F");
};

const setText = (
  { doc, fonts }: Ctx,
  size: number,
  { bold = false, display = false, color = WHITE } = {},
) => {
  doc.setFont(display ? fonts.display : fonts.body, bold ? "bold" : "normal");
  doc.setFontSize(size);
  doc.setTextColor(...color);
};

const heading = (ctx: Ctx, text: string, y: number) => {
  setText(ctx, 10, { bold: true });
  ctx.doc.text(text, W / 2, y, { align: "center", charSpace: 1.2 });
};

const smallLabel = (ctx: Ctx, text: string, y: number) => {
  setText(ctx, 6.5, { bold: true, color: MUTED });
  ctx.doc.text(text, W / 2, y, { align: "center", charSpace: 1 });
};

const pillWidth = (ctx: Ctx, text: string) => {
  setText(ctx, 9, { bold: true });
  return ctx.doc.getTextWidth(text) + PILL_PADDING * 2;
};

const pill = (ctx: Ctx, text: string, x: number, top: number) => {
  const width = pillWidth(ctx, text);
  ctx.doc.setFillColor(...PILL_FILL);
  ctx.doc.setDrawColor(...PILL_STROKE);
  ctx.doc.setLineWidth(0.8);
  ctx.doc.roundedRect(x, top, width, PILL_HEIGHT, PILL_HEIGHT / 2, PILL_HEIGHT / 2, "FD");
  setText(ctx, 9, { bold: true });
  ctx.doc.text(text, x + width / 2, top + PILL_HEIGHT / 2 + 3, { align: "center" });
  return width;
};

/** Wraps pills into centred rows no wider than maxWidth; returns the rows' total height. */
const pillRows = (ctx: Ctx, items: string[], top: number, maxWidth: number, draw: boolean) => {
  const rows: string[][] = [];
  let row: string[] = [];
  let rowWidth = 0;
  for (const item of items) {
    const width = pillWidth(ctx, item);
    if (row.length > 0 && rowWidth + PILL_GAP + width > maxWidth) {
      rows.push(row);
      row = [];
      rowWidth = 0;
    }
    rowWidth += (row.length > 0 ? PILL_GAP : 0) + width;
    row.push(item);
  }
  if (row.length > 0) rows.push(row);

  if (draw) {
    rows.forEach((items, index) => {
      const total =
        items.reduce((sum, item) => sum + pillWidth(ctx, item), 0) +
        PILL_GAP * (items.length - 1);
      let x = (W - total) / 2;
      for (const item of items) {
        x += pill(ctx, item, x, top + index * (PILL_HEIGHT + PILL_GAP)) + PILL_GAP;
      }
    });
  }
  return rows.length * PILL_HEIGHT + (rows.length - 1) * PILL_GAP;
};

const imageFormat = (dataUrl: string) => {
  const type = dataUrl.slice(5, dataUrl.indexOf(";"));
  if (type === "image/jpeg" || type === "image/jpg") return "JPEG";
  if (type === "image/png") return "PNG";
  return null;
};

/** Covers the page with the photo, cropping the overflow like CSS object-fit: cover. */
const drawPhoto = ({ doc }: Ctx, photo: string) => {
  const format = imageFormat(photo);
  if (!format) {
    console.error("EPK photo skipped: unsupported image type");
    return;
  }
  const { width, height } = doc.getImageProperties(photo);
  const scale = Math.max(W / width, H / height);
  doc.addImage(photo, format, (W - width * scale) / 2, (H - height * scale) / 2, width * scale, height * scale);
};

/** Darkens the bottom of the cover so the name and caption read over any photo. */
const bottomShade = ({ doc }: Ctx) => {
  const steps = 24;
  const shadeHeight = 220;
  for (let step = 0; step < steps; step++) {
    doc.setGState(new GState({ opacity: (0.55 * (step + 1)) / steps }));
    doc.setFillColor(0, 0, 0);
    doc.rect(0, H - shadeHeight + (shadeHeight / steps) * step, W, shadeHeight / steps, "F");
  }
  doc.setGState(new GState({ opacity: 1 }));
};

const drawCover = (ctx: Ctx, epk: ArtistEpk) => {
  fillPage(ctx, [90, 14, 20]);
  if (epk.photo) drawPhoto(ctx, epk.photo);
  bottomShade(ctx);

  const name = epk.name.toUpperCase();
  let size = 72;
  setText(ctx, size, { display: true });
  while (ctx.doc.getTextWidth(name) > 380 && size > 32) {
    size -= 4;
    setText(ctx, size, { display: true });
  }
  ctx.doc.text(name, 56, H - 52);

  const caption =
    `#UncoverAfrobeats with ${epk.name} on Pine and Gingr. This profile and its ` +
    "content were auto-generated by Arroweye Pro® Canvas. © All rights reserved.";
  setText(ctx, 9, { color: [235, 235, 235] });
  const lines = ctx.doc.splitTextToSize(caption, 250) as string[];
  ctx.doc.text(lines, 490, H - 52 - (lines.length - 1) * 13, { lineHeightFactor: 1.45 });
};

const bioLines = (ctx: Ctx, bio: string) => {
  setText(ctx, 10.5);
  const lines = bio
    .split(/\n\s*\n/)
    .flatMap((paragraph, index) => [
      ...(index > 0 ? [""] : []),
      ...(ctx.doc.splitTextToSize(paragraph.trim(), BIO_WIDTH) as string[]),
    ]);
  return lines.slice(0, BIO_MAX_LINES);
};

const drawBio = (ctx: Ctx, epk: ArtistEpk, canvasUrl: string | null) => {
  fillPage(ctx);
  const lines = epk.bio ? bioLines(ctx, epk.bio) : [];
  const linkLabels = epk.links.map((link) => link.url.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, ""));
  const discover = canvasUrl?.replace(/^https?:\/\//, "") ?? null;

  const LINE = 17;
  const blockHeight =
    14 +
    (lines.length > 0 ? 24 + lines.length * LINE : 0) +
    (linkLabels.length > 0 ? 34 + PILL_HEIGHT : 0) +
    (discover ? 34 + PILL_HEIGHT : 0);
  let y = (H - blockHeight) / 2 + 10;

  heading(ctx, "ARTIST BIO", y);
  if (lines.length > 0) {
    y += 34;
    setText(ctx, 10.5, { color: [225, 225, 225] });
    ctx.doc.text(lines, W / 2, y, { align: "center", lineHeightFactor: LINE / 10.5 });
    y += (lines.length - 1) * LINE;
  }
  if (linkLabels.length > 0) {
    y += 34;
    smallLabel(ctx, "RELEVANT LINKS", y);
    pillRows(ctx, linkLabels, y + 9, 600, true);
    y += 9 + PILL_HEIGHT;
  }
  if (discover) {
    y += 26;
    smallLabel(ctx, "DISCOVER MORE", y);
    pillRows(ctx, [discover], y + 9, 600, true);
  }
};

const drawStatCard = (ctx: Ctx, stat: EpkStat, x: number, y: number, width: number, height: number) => {
  const { doc } = ctx;
  doc.setFillColor(10, 10, 10);
  doc.setDrawColor(...stat.color);
  doc.setLineWidth(0.8);
  doc.roundedRect(x, y, width, height, 6, 6, "FD");

  setText(ctx, 10, { color: [220, 220, 220] });
  doc.text(stat.label, x + 22, y + 32);
  setText(ctx, 40, { bold: true });
  doc.text(formatEpkValue(stat.value), x + 20, y + 80);

  const barsTop = y + 104;
  const barsBottom = y + height - 22;
  const step = (width - 44) / (BAR_PATTERN.length - 1);
  doc.setDrawColor(...stat.color);
  doc.setLineWidth(1.6);
  BAR_PATTERN.forEach((level, index) => {
    const barX = x + 22 + index * step;
    doc.line(barX, barsBottom, barX, barsBottom - (barsBottom - barsTop) * level);
  });
};

const drawStats = (ctx: Ctx, stats: EpkStat[]) => {
  fillPage(ctx);
  const margin = 50;
  const gap = 22;
  const width = (W - margin * 2 - gap) / 2;
  const height = (H - margin * 2 - gap) / 2;
  stats.forEach((stat, index) => {
    const column = index % 2;
    const row = Math.floor(index / 2);
    drawStatCard(ctx, stat, margin + column * (width + gap), margin + row * (height + gap), width, height);
  });
};

const drawMarketColumn = (ctx: Ctx, label: string, value: string, x: number, y: number) => {
  setText(ctx, 8.5, { color: MUTED });
  ctx.doc.text(label, x, y);
  setText(ctx, 12);
  ctx.doc.text(value, x, y + 18);
};

const drawMarketsAndCollaborations = (ctx: Ctx, epk: ArtistEpk) => {
  fillPage(ctx);
  const { primary, secondary } = epk.markets;
  const hasMarkets = Boolean(primary || secondary);
  const collaboratorsHeight =
    epk.collaborators.length > 0 ? pillRows(ctx, epk.collaborators, 0, 600, false) : 0;

  const blockHeight =
    (hasMarkets ? 14 + 40 + 18 : 0) +
    (hasMarkets && collaboratorsHeight > 0 ? 70 : 0) +
    (collaboratorsHeight > 0 ? 14 + 26 + collaboratorsHeight : 0);
  let y = (H - blockHeight) / 2 + 10;

  if (hasMarkets) {
    heading(ctx, "KEY MARKETS", y);
    y += 40;
    if (primary) drawMarketColumn(ctx, "Primary Market", primary, 150, y);
    if (secondary) drawMarketColumn(ctx, "Secondary Market", secondary, 540, y);
    y += 18 + 70;
  }
  if (collaboratorsHeight > 0) {
    heading(ctx, "COLLABORATIONS", y);
    pillRows(ctx, epk.collaborators, y + 26, 600, true);
  }
};

/**
 * The artist's press kit as a landscape PDF: cover, bio and links, headline
 * stats, then markets and collaborations. Sections without data are left out.
 */
export const renderArtistEpk = (
  doc: jsPDF,
  fonts: EpkFonts,
  epk: ArtistEpk,
  canvasUrl: string | null,
) => {
  const ctx: Ctx = { doc, fonts };
  const stats = readEpkStats(epk.platforms);
  const hasStats = stats.some((stat) => stat.value > 0);
  const hasMarkets = Boolean(epk.markets.primary || epk.markets.secondary);

  drawCover(ctx, epk);

  if (epk.bio || epk.links.length > 0 || canvasUrl) {
    doc.addPage();
    drawBio(ctx, epk, canvasUrl);
  }
  if (hasStats) {
    doc.addPage();
    drawStats(ctx, stats);
  }
  if (hasMarkets || epk.collaborators.length > 0) {
    doc.addPage();
    drawMarketsAndCollaborations(ctx, epk);
  }
  return doc;
};

export const createEpkDocument = () =>
  new jsPDF({ orientation: "landscape", unit: "pt", format: "letter" });
