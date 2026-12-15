/** The parts Chaser marks with data-part in its invitation and appreciation emails. */
export const PREVIEW_PARTS = [
  "page",
  "card",
  "header",
  "script",
  "title",
  "details",
  "body",
  "heading",
  "message",
  "primaryButton",
  "secondaryButton",
  "footer",
] as const;

export type PreviewPart = (typeof PREVIEW_PARTS)[number];

export const isPreviewPart = (value: unknown): value is PreviewPart =>
  PREVIEW_PARTS.includes(value as PreviewPart);
