export interface DesignSides {
  top: number;
  right: number;
  bottom: number;
  left: number;
}

export interface DesignCorners {
  topLeft: number;
  topRight: number;
  bottomRight: number;
  bottomLeft: number;
}

export const DESIGN_FONTS = ["avenir", "futura", "helvetica", "arial", "verdana", "trebuchet", "georgia", "times", "script"] as const;
export type DesignFont = (typeof DESIGN_FONTS)[number];

export const DESIGN_WEIGHTS = [400, 500, 600, 700] as const;
export type DesignWeight = (typeof DESIGN_WEIGHTS)[number];

export const DESIGN_ALIGNS = ["left", "center"] as const;
export type DesignAlign = (typeof DESIGN_ALIGNS)[number];

export const BUTTON_STYLES = ["filled", "outline"] as const;
export type ButtonStyle = (typeof BUTTON_STYLES)[number];

/** Mirrors Chaser's design: colours are #rrggbb, sizes pixels, fonts ids Chaser turns into email-safe stacks. */
export interface InvitationDesign {
  pageBackground: string;
  cardBackground: string;
  cardBorderColor: string;
  cardBorder: DesignSides;
  cardRadius: DesignCorners;
  heroBackground: string;
  heroTextColor: string;
  accentColor: string;
  heroBorderColor: string;
  heroBorder: DesignSides;
  headingColor: string;
  buttonColor: string;
  buttonTextColor: string;
  scriptFont: DesignFont;
  headingFont: DesignFont;
  bodyFont: DesignFont;
  buttonFont: DesignFont;
  titleSize: number;
  titleWeight: DesignWeight;
  headingSize: number;
  headingWeight: DesignWeight;
  bodySize: number;
  bodyWeight: DesignWeight;
  buttonSize: number;
  buttonWeight: DesignWeight;
  heroAlign: DesignAlign;
  bodyAlign: DesignAlign;
  footerAlign: DesignAlign;
  heroPadding: DesignSides;
  bodyPadding: DesignSides;
  footerPadding: DesignSides;
  buttonRadius: number;
  buttonStyle: ButtonStyle;
  /** The invitation's Decline button; font, size, weight and corners are shared with the main button. */
  secondaryButtonColor: string;
  secondaryButtonTextColor: string;
  secondaryButtonStyle: ButtonStyle;
}

export interface InvitationFields {
  tagline: string;
  title: string;
  /** yyyy-mm-dd */
  date: string;
  /** HH:mm */
  startTime: string;
  endTime: string;
  location: string;
  host: string;
  description: string;
  respondBy: string;
  heading: string;
  message: string;
  /** Missing on invitations saved before designs existed: the defaults apply. */
  design?: InvitationDesign;
}

export type InvitationTextField = Exclude<keyof InvitationFields, "design">;
