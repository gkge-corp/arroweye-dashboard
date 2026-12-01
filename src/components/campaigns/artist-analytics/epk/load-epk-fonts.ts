import type { jsPDF } from "jspdf";

// jsPDF needs TTF files; fontsource serves them from jsDelivr.
const FONT_BASE = "https://cdn.jsdelivr.net/fontsource/fonts";

const FONTS = [
  { family: "Display", style: "normal", url: `${FONT_BASE}/bebas-neue@latest/latin-400-normal.ttf` },
  { family: "Body", style: "normal", url: `${FONT_BASE}/space-grotesk@latest/latin-400-normal.ttf` },
  { family: "Body", style: "bold", url: `${FONT_BASE}/space-grotesk@latest/latin-700-normal.ttf` },
];

export interface EpkFonts {
  display: string;
  body: string;
}

const FALLBACK: EpkFonts = { display: "helvetica", body: "helvetica" };

const toBase64 = (buffer: ArrayBuffer) => {
  const bytes = new Uint8Array(buffer);
  let binary = "";
  const CHUNK = 0x8000;
  for (let index = 0; index < bytes.length; index += CHUNK) {
    binary += String.fromCharCode(...bytes.subarray(index, index + CHUNK));
  }
  return btoa(binary);
};

const fetchFont = async (url: string) => {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`Font ${url} returned ${response.status}`);
  return toBase64(await response.arrayBuffer());
};

/** Registers the EPK fonts on the document, or falls back to Helvetica if any fail to load. */
export const loadEpkFonts = async (doc: jsPDF): Promise<EpkFonts> => {
  try {
    const files = await Promise.all(FONTS.map((font) => fetchFont(font.url)));
    FONTS.forEach((font, index) => {
      const fileName = `${font.family}-${font.style}.ttf`;
      doc.addFileToVFS(fileName, files[index]);
      doc.addFont(fileName, font.family, font.style);
    });
    return { display: "Display", body: "Body" };
  } catch (error) {
    console.error("EPK fonts failed to load, using Helvetica:", error);
    return FALLBACK;
  }
};
