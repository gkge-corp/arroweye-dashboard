import type {
  DesignCorners,
  DesignSides,
  InvitationDesign,
} from "@/types/mailer";

export const SIDE_KEYS: (keyof DesignSides)[] = ["top", "right", "bottom", "left"];
export const CORNER_KEYS: (keyof DesignCorners)[] = [
  "topLeft",
  "topRight",
  "bottomRight",
  "bottomLeft",
];

export const BORDER_MAX = 12;
export const RADIUS_MAX = 40;

export const DEFAULT_DESIGN: InvitationDesign = {
  pageBackground: "#efede7",
  cardBackground: "#fffefa",
  cardBorderColor: "#b89b68",
  cardBorder: { top: 5, right: 0, bottom: 3, left: 0 },
  cardRadius: { topLeft: 0, topRight: 0, bottomRight: 0, bottomLeft: 0 },
  heroBackground: "#202820",
  heroTextColor: "#fffefa",
  accentColor: "#d2bd94",
  heroBorderColor: "#b89b68",
  heroBorder: { top: 1, right: 1, bottom: 1, left: 1 },
  headingColor: "#242923",
  buttonColor: "#202820",
  buttonTextColor: "#fffefa",
};

export type DesignColorKey = {
  [K in keyof InvitationDesign]: InvitationDesign[K] extends string ? K : never;
}[keyof InvitationDesign];

const COLOR_PATTERN = /^#[0-9a-f]{6}$/i;

const toColor = (value: unknown, fallback: string) =>
  typeof value === "string" && COLOR_PATTERN.test(value) ? value.toLowerCase() : fallback;

export const clampSize = (value: unknown, max: number, fallback: number) => {
  const size = Math.round(Number(value));
  return Number.isFinite(size) ? Math.min(max, Math.max(0, size)) : fallback;
};

const toSides = (value: Partial<DesignSides> | undefined, fallback: DesignSides) =>
  Object.fromEntries(
    SIDE_KEYS.map((key) => [key, clampSize(value?.[key], BORDER_MAX, fallback[key])]),
  ) as unknown as DesignSides;

const toCorners = (value: Partial<DesignCorners> | undefined, fallback: DesignCorners) =>
  Object.fromEntries(
    CORNER_KEYS.map((key) => [key, clampSize(value?.[key], RADIUS_MAX, fallback[key])]),
  ) as unknown as DesignCorners;

/**
 * Fills gaps with defaults and drops anything that isn't a plain colour or size,
 * since these values are written straight into the email's inline styles.
 */
export const resolveInvitationDesign = (
  design?: Partial<InvitationDesign>,
): InvitationDesign => {
  const color = (key: DesignColorKey) => toColor(design?.[key], DEFAULT_DESIGN[key]);

  return {
    pageBackground: color("pageBackground"),
    cardBackground: color("cardBackground"),
    cardBorderColor: color("cardBorderColor"),
    cardBorder: toSides(design?.cardBorder, DEFAULT_DESIGN.cardBorder),
    cardRadius: toCorners(design?.cardRadius, DEFAULT_DESIGN.cardRadius),
    heroBackground: color("heroBackground"),
    heroTextColor: color("heroTextColor"),
    accentColor: color("accentColor"),
    heroBorderColor: color("heroBorderColor"),
    heroBorder: toSides(design?.heroBorder, DEFAULT_DESIGN.heroBorder),
    headingColor: color("headingColor"),
    buttonColor: color("buttonColor"),
    buttonTextColor: color("buttonTextColor"),
  };
};

/** Inline CSS for each side's border; a 0 side gets no border. */
export const toBorderCss = (sides: DesignSides, color: string) =>
  SIDE_KEYS.map((key) =>
    sides[key] ? `border-${key}:${sides[key]}px solid ${color}` : `border-${key}:0`,
  ).join(";");

/** Inline CSS for the corners, or nothing when all are square. */
export const toRadiusCss = (corners: DesignCorners) =>
  CORNER_KEYS.some((key) => corners[key])
    ? `border-radius:${CORNER_KEYS.map((key) => `${corners[key]}px`).join(" ")};overflow:hidden`
    : "";
