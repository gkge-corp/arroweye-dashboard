import {
  BUTTON_STYLES,
  DESIGN_ALIGNS,
  DESIGN_FONTS,
  DESIGN_WEIGHTS,
  type DesignCorners,
  type DesignFont,
  type DesignSides,
  type DesignWeight,
  type InvitationDesign,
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
export const PADDING_MAX = 80;

export type SizeKey = "titleSize" | "headingSize" | "bodySize" | "buttonSize";

export const SIZE_LIMITS: Record<SizeKey, { min: number; max: number }> = {
  titleSize: { min: 20, max: 64 },
  headingSize: { min: 14, max: 48 },
  bodySize: { min: 11, max: 22 },
  buttonSize: { min: 9, max: 18 },
};

export const FONT_LABELS: Record<DesignFont, string> = {
  avenir: "Avenir",
  futura: "Futura",
  helvetica: "Helvetica",
  arial: "Arial",
  verdana: "Verdana",
  trebuchet: "Trebuchet",
  georgia: "Georgia",
  times: "Times",
  script: "Script",
};

export const WEIGHT_LABELS: Record<DesignWeight, string> = {
  400: "Regular",
  500: "Medium",
  600: "Semibold",
  700: "Bold",
};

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
  scriptFont: "script",
  headingFont: "avenir",
  bodyFont: "avenir",
  buttonFont: "avenir",
  titleSize: 40,
  titleWeight: 700,
  headingSize: 24,
  headingWeight: 700,
  bodySize: 14,
  bodyWeight: 400,
  buttonSize: 10,
  buttonWeight: 700,
  heroAlign: "center",
  bodyAlign: "center",
  footerAlign: "center",
  heroPadding: { top: 42, right: 34, bottom: 39, left: 34 },
  bodyPadding: { top: 38, right: 48, bottom: 38, left: 48 },
  footerPadding: { top: 24, right: 24, bottom: 27, left: 24 },
  buttonRadius: 0,
  buttonStyle: "filled",
  secondaryButtonColor: "#c9bea9",
  secondaryButtonTextColor: "#5e594e",
  secondaryButtonStyle: "outline",
};

export type DesignColorKey = {
  [K in keyof InvitationDesign]: InvitationDesign[K] extends string ? K : never;
}[keyof InvitationDesign];

export type DesignFontKey = "scriptFont" | "headingFont" | "bodyFont" | "buttonFont";
export type DesignWeightKey = "titleWeight" | "headingWeight" | "bodyWeight" | "buttonWeight";
export type DesignAlignKey = "heroAlign" | "bodyAlign" | "footerAlign";
export type DesignPaddingKey = "heroPadding" | "bodyPadding" | "footerPadding";

const COLOR_PATTERN = /^#[0-9a-f]{6}$/i;

const toColor = (value: unknown, fallback: string) =>
  typeof value === "string" && COLOR_PATTERN.test(value) ? value.toLowerCase() : fallback;

export const clampSize = (value: unknown, min: number, max: number, fallback: number) => {
  const size = Math.round(Number(value));
  return value !== null && value !== undefined && Number.isFinite(size)
    ? Math.min(max, Math.max(min, size))
    : fallback;
};

const toOption = <T>(value: unknown, options: readonly T[], fallback: T) =>
  options.includes(value as T) ? (value as T) : fallback;

const toSides = (value: Partial<DesignSides> | undefined, max: number, fallback: DesignSides) =>
  Object.fromEntries(
    SIDE_KEYS.map((key) => [key, clampSize(value?.[key], 0, max, fallback[key])]),
  ) as unknown as DesignSides;

const toCorners = (value: Partial<DesignCorners> | undefined, fallback: DesignCorners) =>
  Object.fromEntries(
    CORNER_KEYS.map((key) => [key, clampSize(value?.[key], 0, RADIUS_MAX, fallback[key])]),
  ) as unknown as DesignCorners;

/**
 * Same rules as Chaser's resolveDesign: fills gaps with defaults and drops anything
 * that isn't a plain colour, size or known choice. Saved designs missing a key get its default.
 */
export const resolveInvitationDesign = (
  design?: Partial<InvitationDesign>,
): InvitationDesign => {
  const color = (key: DesignColorKey) => toColor(design?.[key], DEFAULT_DESIGN[key]);
  const size = (key: SizeKey) =>
    clampSize(design?.[key], SIZE_LIMITS[key].min, SIZE_LIMITS[key].max, DEFAULT_DESIGN[key]);
  const font = (key: DesignFontKey) => toOption(design?.[key], DESIGN_FONTS, DEFAULT_DESIGN[key]);
  const weight = (key: DesignWeightKey) =>
    toOption(design?.[key], DESIGN_WEIGHTS, DEFAULT_DESIGN[key]);
  const align = (key: DesignAlignKey) => toOption(design?.[key], DESIGN_ALIGNS, DEFAULT_DESIGN[key]);
  const padding = (key: DesignPaddingKey) =>
    toSides(design?.[key], PADDING_MAX, DEFAULT_DESIGN[key]);

  return {
    pageBackground: color("pageBackground"),
    cardBackground: color("cardBackground"),
    cardBorderColor: color("cardBorderColor"),
    cardBorder: toSides(design?.cardBorder, BORDER_MAX, DEFAULT_DESIGN.cardBorder),
    cardRadius: toCorners(design?.cardRadius, DEFAULT_DESIGN.cardRadius),
    heroBackground: color("heroBackground"),
    heroTextColor: color("heroTextColor"),
    accentColor: color("accentColor"),
    heroBorderColor: color("heroBorderColor"),
    heroBorder: toSides(design?.heroBorder, BORDER_MAX, DEFAULT_DESIGN.heroBorder),
    headingColor: color("headingColor"),
    buttonColor: color("buttonColor"),
    buttonTextColor: color("buttonTextColor"),
    scriptFont: font("scriptFont"),
    headingFont: font("headingFont"),
    bodyFont: font("bodyFont"),
    buttonFont: font("buttonFont"),
    titleSize: size("titleSize"),
    titleWeight: weight("titleWeight"),
    headingSize: size("headingSize"),
    headingWeight: weight("headingWeight"),
    bodySize: size("bodySize"),
    bodyWeight: weight("bodyWeight"),
    buttonSize: size("buttonSize"),
    buttonWeight: weight("buttonWeight"),
    heroAlign: align("heroAlign"),
    bodyAlign: align("bodyAlign"),
    footerAlign: align("footerAlign"),
    heroPadding: padding("heroPadding"),
    bodyPadding: padding("bodyPadding"),
    footerPadding: padding("footerPadding"),
    buttonRadius: clampSize(design?.buttonRadius, 0, RADIUS_MAX, DEFAULT_DESIGN.buttonRadius),
    buttonStyle: toOption(design?.buttonStyle, BUTTON_STYLES, DEFAULT_DESIGN.buttonStyle),
    secondaryButtonColor: color("secondaryButtonColor"),
    secondaryButtonTextColor: color("secondaryButtonTextColor"),
    secondaryButtonStyle: toOption(
      design?.secondaryButtonStyle,
      BUTTON_STYLES,
      DEFAULT_DESIGN.secondaryButtonStyle,
    ),
  };
};
