export interface MailerRecipient {
  email: string;
  fields: Record<string, string>;
}

export type LoadSheetResult =
  | {
      success: true;
      columns: string[];
      recipients: MailerRecipient[];
      skipped: number;
      /** Rows whose "Invite sent?" box is already ticked. */
      alreadyInvited: number;
    }
  | { success: false; message: string };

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

/** Colours are #rrggbb; sizes are pixels. */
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

export type MailerImageUploadResult =
  | { success: true; uploadUrl: string; contentType: string; key: string }
  | { success: false; message: string };

export interface MailerSendFailure {
  email: string;
  message: string;
}

export type SendMailerBatchResult =
  | {
      success: true;
      sent: number;
      failed: MailerSendFailure[];
      /** False when invitations went out but "Invite sent?" couldn't be ticked. */
      sheetUpdated: boolean;
    }
  | { success: false; message: string };

export type ReminderStage = "3-day" | "1-day";

export type ScheduledInvitationStatus =
  | "scheduled"
  | "active"
  | "done"
  | "cancelled"
  | "sent";

/**
 * A saved invitation. Scheduled ones are sent by the daily cron, which keeps
 * inviting new sheet rows; "sent" ones went out with Send now and are kept as history.
 */
export interface ScheduledInvitation {
  id: string;
  createdAt: string;
  createdBy: string;
  sheetUrl: string;
  invitation: InvitationFields;
  imageKey?: string;
  /** Shown under the Accept and Decline buttons. */
  footerImageKey?: string;
  /** Origin the RSVP links point at, captured when scheduled. */
  baseUrl: string;
  /** yyyy-mm-dd, Lagos time: first day the cron sends. */
  sendOn: string;
  /** yyyy-mm-dd, Lagos time: last day new sheet rows are invited. */
  autoInviteUntil: string;
  status: ScheduledInvitationStatus;
  sentCount: number;
  lastRunAt?: string;
  lastError?: string;
  /** Confirmed guests already sent each event reminder, so reruns skip them. */
  remindersSent?: Partial<Record<ReminderStage, string[]>>;
}

export type ScheduleActionResult =
  | { success: true; schedule: ScheduledInvitation }
  | { success: false; message: string };
