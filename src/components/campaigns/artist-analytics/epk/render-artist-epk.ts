import { GState, jsPDF } from "jspdf";

import {
  formatEpkValue,
  BAR_PATTERN,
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
// Collaborator pill outlines, cycled in order as in the reference EPK.
const COLLAB_STROKES: [number, number, number][] = [
  [236, 72, 153],
  [59, 130, 246],
  [163, 230, 53],
  [34, 197, 94],
  [168, 85, 247],
  [79, 70, 229],
  [217, 70, 239],
];
const COLLAB_PILL_WIDTH = 121;
const COLLAB_PILL_HEIGHT = 36;
const COLLAB_PILL_GAP = 15;
const COLLABS_PER_ROW = 5;

const PILL_HEIGHT = 22;
const PILL_PADDING = 16;
const PILL_GAP = 10;
const BIO_WIDTH = 540;
const BIO_MAX_LINES = 22;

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

/** The stat's description in a rounded badge; returns the badge's bottom edge. */
const drawStatBadge = (ctx: Ctx, text: string, x: number, top: number, maxWidth: number) => {
  const { doc } = ctx;
  const padding = 8;
  const lineHeight = 9.5;
  setText(ctx, 8, { color: [205, 205, 205] });
  const lines = doc.splitTextToSize(text, maxWidth - padding * 2) as string[];
  const width = Math.max(...lines.map((line) => doc.getTextWidth(line))) + padding * 2;
  const height = lines.length * lineHeight + 8;
  doc.setFillColor(...PILL_FILL);
  const radius = Math.min(9, height / 2);
  doc.roundedRect(x, top, width, height, radius, radius, "F");
  doc.text(lines, x + padding, top + 4 + 7, { lineHeightFactor: lineHeight / 8 });
  return top + height;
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
  const badgeBottom = drawStatBadge(ctx, stat.description, x + 22, y + 92, width - 44);

  const barsTop = badgeBottom + 14;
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
  setText(ctx, 12, { bold: true, color: [128, 128, 128] });
  ctx.doc.text(label, x, y);
  setText(ctx, 14);
  ctx.doc.text(value, x, y + 25);
};

const pageHeading = (ctx: Ctx, text: string, y: number) => {
  setText(ctx, 13, { bold: true });
  ctx.doc.text(text, W / 2, y, { align: "center", charSpace: 2 });
};

const collaboratorPillWidth = (ctx: Ctx, name: string) => {
  setText(ctx, 11, { bold: true });
  return Math.max(COLLAB_PILL_WIDTH, ctx.doc.getTextWidth(name) + PILL_PADDING * 2);
};

const collaboratorRows = (names: string[]) => {
  const rows: string[][] = [];
  for (let index = 0; index < names.length; index += COLLABS_PER_ROW) {
    rows.push(names.slice(index, index + COLLABS_PER_ROW));
  }
  return rows;
};

/** Fixed-width pills, five to a centred row, each outlined in its own colour. */
const drawCollaborators = (ctx: Ctx, names: string[], top: number) => {
  const { doc } = ctx;
  collaboratorRows(names).forEach((row, rowIndex) => {
    const widths = row.map((name) => collaboratorPillWidth(ctx, name));
    const total = widths.reduce((sum, width) => sum + width, 0) + COLLAB_PILL_GAP * (row.length - 1);
    const rowTop = top + rowIndex * (COLLAB_PILL_HEIGHT + COLLAB_PILL_GAP);
    let x = (W - total) / 2;
    row.forEach((name, index) => {
      const width = widths[index];
      const radius = COLLAB_PILL_HEIGHT / 2;
      doc.setFillColor(50, 50, 50);
      doc.setDrawColor(...COLLAB_STROKES[(rowIndex * COLLABS_PER_ROW + index) % COLLAB_STROKES.length]);
      doc.setLineWidth(1);
      doc.roundedRect(x, rowTop, width, COLLAB_PILL_HEIGHT, radius, radius, "FD");
      setText(ctx, 11, { bold: true });
      doc.text(name, x + width / 2, rowTop + radius + 4, { align: "center" });
      x += width + COLLAB_PILL_GAP;
    });
  });
};

const drawMarketsAndCollaborations = (ctx: Ctx, epk: ArtistEpk) => {
  fillPage(ctx);
  const { primary, secondary } = epk.markets;
  const hasMarkets = Boolean(primary || secondary);
  const rowCount = collaboratorRows(epk.collaborators).length;
  const collaboratorsHeight =
    rowCount > 0 ? rowCount * COLLAB_PILL_HEIGHT + (rowCount - 1) * COLLAB_PILL_GAP : 0;

  const blockHeight =
    (hasMarkets ? 58 + 25 : 0) +
    (hasMarkets && collaboratorsHeight > 0 ? 101 : 0) +
    (collaboratorsHeight > 0 ? 39 + collaboratorsHeight : 0);
  let y = (H - blockHeight) / 2;

  if (hasMarkets) {
    pageHeading(ctx, "KEY MARKETS", y);
    y += 58;
    if (primary) drawMarketColumn(ctx, "Primary Market", primary, 127, y);
    if (secondary) drawMarketColumn(ctx, "Secondary Market", secondary, 539, y);
    y += 25 + 101;
  }
  if (collaboratorsHeight > 0) {
    pageHeading(ctx, "COLLABORATIONS", y);
    drawCollaborators(ctx, epk.collaborators, y + 39);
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
