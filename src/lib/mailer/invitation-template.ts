import { format, isValid, parseISO } from "date-fns";

import type { InvitationFields } from "@/types/mailer";

// The email itself is rendered by Chaser, for previews and sends alike.

export const DEFAULT_INVITATION: InvitationFields = {
  tagline: "You are cordially invited",
  title: "",
  date: "",
  startTime: "",
  endTime: "",
  location: "",
  host: "",
  description: "",
  respondBy: "",
  heading: "Will you be joining us?",
  message: "Please confirm your attendance below.",
};

export const formatInvitationDate = (value: string) => {
  const date = parseISO(value);
  return isValid(date) ? format(date, "EEEE, MMMM d, yyyy") : "";
};

/** Returns a message for the first missing required field, or null. */
export const validateInvitation = (fields: InvitationFields) => {
  if (!fields.title.trim()) return "Add the event title.";
  if (!formatInvitationDate(fields.date)) return "Add the event date.";
  if (!fields.location.trim()) return "Add the event location.";
  return null;
};
