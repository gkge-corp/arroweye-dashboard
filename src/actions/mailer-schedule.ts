"use server";

import { randomUUID } from "node:crypto";

import { parseSheetUrl } from "@/lib/mailer/google-sheet";
import {
  prepareRsvpSheet,
  SheetAccessError,
} from "@/lib/mailer/google-sheets-api";
import { validateInvitation } from "@/lib/mailer/invitation-template";
import {
  getAutoInviteUntil,
  todayInMailerZone,
} from "@/lib/mailer/schedule-dates";
import {
  assertRsvpLinksConfigured,
  RsvpConfigError,
} from "@/lib/mailer/rsvp-token";
import { toInvitationFields } from "@/lib/mailer/send-invitation";
import { getAppBaseUrl } from "@/lib/server/get-app-base-url";
import { getAuthorizedStaff } from "@/lib/server/get-authorized-staff";
import {
  createMailerImageViewUrl,
  isMailerImageKey,
} from "@/lib/storage/mailer-images";
import {
  isScheduleId,
  listSchedules,
  readSchedule,
  writeSchedule,
} from "@/lib/storage/mailer-schedules";
import type {
  InvitationFields,
  ScheduleActionResult,
  ScheduledInvitation,
} from "@/types/mailer";

interface ScheduleInvitationInput {
  sheetUrl: string;
  invitation: InvitationFields;
  imageKey?: string;
  footerImageKey?: string;
  sendOn: string;
}

const validateSchedule = (input: ScheduleInvitationInput) => {
  const invitationError = validateInvitation(toInvitationFields(input.invitation));
  if (invitationError) return invitationError;
  if (!parseSheetUrl(String(input.sheetUrl))) {
    return "Import recipients from a Google Sheet first.";
  }
  if (!/^\d{4}-\d{2}-\d{2}$/.test(String(input.sendOn))) {
    return "Pick a send date.";
  }
  if (input.sendOn < todayInMailerZone()) {
    return "Pick today or a later date.";
  }
  if (input.imageKey && !isMailerImageKey(String(input.imageKey))) {
    return "The image is invalid. Remove it and try again.";
  }
  if (input.footerImageKey && !isMailerImageKey(String(input.footerImageKey))) {
    return "The bottom image is invalid. Remove it and try again.";
  }
  return null;
};

export async function scheduleInvitation(
  input: ScheduleInvitationInput,
): Promise<ScheduleActionResult> {
  const validationError = validateSchedule(input);
  if (validationError) return { success: false, message: validationError };

  try {
    const user = await getAuthorizedStaff();
    assertRsvpLinksConfigured();
    await prepareRsvpSheet(parseSheetUrl(input.sheetUrl)!);

    const invitation = toInvitationFields(input.invitation);
    const schedule: ScheduledInvitation = {
      id: randomUUID(),
      createdAt: new Date().toISOString(),
      createdBy: user.email,
      sheetUrl: input.sheetUrl.trim(),
      invitation,
      imageKey: input.imageKey,
      footerImageKey: input.footerImageKey,
      baseUrl: await getAppBaseUrl(),
      sendOn: input.sendOn,
      autoInviteUntil: getAutoInviteUntil(
        input.sendOn,
        invitation.respondBy,
        invitation.date,
      ),
      status: "scheduled",
      sentCount: 0,
    };
    await writeSchedule(schedule);
    return { success: true, schedule };
  } catch (error) {
    console.error("Scheduling the invitation failed:", error);
    if (error instanceof SheetAccessError || error instanceof RsvpConfigError) {
      return { success: false, message: error.message };
    }
    return { success: false, message: "The invitation could not be scheduled." };
  }
}

/** Every saved invitation, newest first. */
export async function listInvitations(): Promise<ScheduledInvitation[]> {
  await getAuthorizedStaff();
  const schedules = await listSchedules();
  return schedules.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

interface RecordSentInvitationInput {
  sheetUrl: string;
  invitation: InvitationFields;
  imageKey?: string;
  footerImageKey?: string;
  sentCount: number;
}

/** Keeps a Send now invitation so it can be found and reopened later. */
export async function recordSentInvitation(
  input: RecordSentInvitationInput,
): Promise<ScheduleActionResult> {
  if (!parseSheetUrl(String(input.sheetUrl))) {
    return { success: false, message: "The sheet link is invalid." };
  }
  if (input.imageKey && !isMailerImageKey(String(input.imageKey))) {
    return { success: false, message: "The image is invalid." };
  }
  if (input.footerImageKey && !isMailerImageKey(String(input.footerImageKey))) {
    return { success: false, message: "The bottom image is invalid." };
  }

  try {
    const user = await getAuthorizedStaff();
    const today = todayInMailerZone();
    const record: ScheduledInvitation = {
      id: randomUUID(),
      createdAt: new Date().toISOString(),
      createdBy: user.email,
      sheetUrl: input.sheetUrl.trim(),
      invitation: toInvitationFields(input.invitation),
      imageKey: input.imageKey,
      footerImageKey: input.footerImageKey,
      baseUrl: await getAppBaseUrl(),
      sendOn: today,
      autoInviteUntil: today,
      status: "sent",
      sentCount: Number(input.sentCount) || 0,
      lastRunAt: new Date().toISOString(),
    };
    await writeSchedule(record);
    return { success: true, schedule: record };
  } catch (error) {
    console.error("Saving the sent invitation failed:", error);
    return { success: false, message: "The invitation could not be saved to history." };
  }
}

/** A short-lived link to show a saved invitation's image in the composer. */
export async function getInvitationImageUrl(key: string): Promise<string | null> {
  if (!isMailerImageKey(String(key))) return null;
  await getAuthorizedStaff();
  return createMailerImageViewUrl(key);
}

export async function cancelScheduledInvitation(
  id: string,
): Promise<ScheduleActionResult> {
  if (!isScheduleId(String(id))) {
    return { success: false, message: "This schedule could not be found." };
  }

  try {
    await getAuthorizedStaff();
    const schedule = await readSchedule(id);
    const cancelled: ScheduledInvitation = { ...schedule, status: "cancelled" };
    await writeSchedule(cancelled);
    return { success: true, schedule: cancelled };
  } catch (error) {
    console.error("Cancelling the scheduled invitation failed:", error);
    return { success: false, message: "The schedule could not be cancelled." };
  }
}
