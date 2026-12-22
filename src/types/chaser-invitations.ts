import type { InvitationDesign, InvitationFields } from "@/types/mailer";

export type InvitationStatus = "draft" | "scheduled" | "cancelled";

/** The thank-you sent after the event; the gallery button only shows with a link. */
export interface AppreciationContent {
  kicker: string;
  title: string;
  eyebrow: string;
  heading: string;
  message: string;
  galleryLabel: string;
  galleryUrl: string;
  buttonLabel: string;
  galleryNote: string;
}
export type GuestRsvp = "pending" | "accepted" | "declined";

export interface InvitationCounts {
  guests: number;
  invited: number;
  accepted: number;
  declined: number;
}

export interface InvitationSummary {
  id: string;
  title: string;
  event_date: string;
  project: { id: number; title: string };
  status: InvitationStatus;
  send_on: string;
  auto_invite_until: string;
  sheet_url: string;
  counts: InvitationCounts;
  last_synced_at: string | null;
  last_sync_error: string | null;
  updated_at: string;
}

export interface InvitationFlow {
  id: string;
  name: string;
  status: "draft" | "published" | "paused";
  /** What starts it, from the published version. Days and answer depend on the type. */
  trigger: { type: string | null; days: number | null; answer: "accepted" | "declined" | null };
  /** Guests whose latest email from it failed. */
  failed_guests: number;
}

export interface InvitationDetail extends InvitationSummary {
  event_id: number | null;
  fields: Omit<InvitationFields, "design">;
  design: InvitationDesign;
  appreciation: AppreciationContent;
  /** Null uses the invitation's design. */
  appreciation_design: InvitationDesign | null;
  image_key: string | null;
  image_url: string | null;
  footer_image_key: string | null;
  footer_image_url: string | null;
  appreciation_image_key: string | null;
  appreciation_image_url: string | null;
  share_with: string;
  flows: InvitationFlow[];
}

export interface GuestSyncResult {
  /** Null when the sheet couldn't be read; the invitation's last_sync_error says why. */
  added: number | null;
  invitation: InvitationDetail;
}

export interface InvitationList {
  invitations: InvitationSummary[];
  projects: { id: number; title: string; code: string | null }[];
  /** The address guest sheets are shared with, as an editor. */
  share_with: string;
}

export interface InvitationGuest {
  email: string;
  invited_at: string | null;
  rsvp: GuestRsvp;
  rsvp_at: string | null;
  reminded_at: string | null;
  /** The automatic reminder failed and none has gone out since. */
  reminder_failed: boolean;
  thanked_at: string | null;
}

export type GuestEmail = "invitation" | "reminder" | "appreciation";

export interface SendToGuestsInput {
  email: GuestEmail;
  /** Ten at most per request. */
  guests: string[];
  /** Also send to guests who already got this email. */
  resend: boolean;
}

/** Guest addresses by what happened to each. Skipped guests had it already or shouldn't get it. */
export interface SendToGuestsResult {
  sent: string[];
  skipped: string[];
  failed: string[];
}

export interface InvitationContent {
  fields: Omit<InvitationFields, "design">;
  design: InvitationDesign | null;
  appreciation: AppreciationContent;
  appreciation_design: InvitationDesign | null;
  image_key: string | null;
  footer_image_key: string | null;
  appreciation_image_key: string | null;
}

/** Previews also take the composer's own image URLs, so a picked image shows before it's uploaded. */
export interface InvitationPreviewInput extends InvitationContent {
  image_src: string | null;
  footer_image_src: string | null;
  appreciation_image_src: string | null;
}

export interface InvitationInput extends InvitationContent {
  campaign_id: number;
  event_id: number | null;
  sheet_url: string;
  send_on: string;
}

export interface GuestSheetCheck {
  spreadsheetId: string;
  tabId: number;
  columns: string[];
  guest_count: number;
  already_invited: number;
  share_with: string;
}

export interface InvitationImageUpload {
  key: string;
  content_type: string;
  upload_url: string;
  view_url: string;
}

export type RsvpAnswer = "accept" | "decline";

export interface RsvpSummary {
  test: boolean;
  email: string | null;
  title: string;
  rsvp: GuestRsvp;
  closed: boolean;
}
