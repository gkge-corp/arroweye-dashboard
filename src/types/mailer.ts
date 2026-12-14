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
