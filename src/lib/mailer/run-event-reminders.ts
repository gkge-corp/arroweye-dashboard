import "server-only";

import { differenceInCalendarDays, parseISO } from "date-fns";

import { sendZeptoMail } from "@/lib/email/zeptomail";
import {
  loadEventForecast,
  type EventForecast,
} from "@/lib/mailer/event-forecast";
import { parseSheetUrl, type SheetRef } from "@/lib/mailer/google-sheet";
import { listConfirmedEmails } from "@/lib/mailer/google-sheets-api";
import { renderEventReminderEmail } from "@/lib/mailer/rsvp-email";
import { todayInMailerZone } from "@/lib/mailer/schedule-dates";
import {
  chunk,
  getRsvpLinks,
  SEND_CONCURRENCY,
  toInvitationFields,
} from "@/lib/mailer/send-invitation";
import { listSchedules, writeSchedule } from "@/lib/storage/mailer-schedules";
import type {
  InvitationFields,
  ReminderStage,
  ScheduledInvitation,
} from "@/types/mailer";

export interface ReminderRunSummary {
  id: string;
  title: string;
  stage: ReminderStage;
  sent: number;
  failed: number;
  remaining: number;
  error?: string;
}

const STAGE_BY_DAYS_LEFT: Record<number, ReminderStage> = {
  3: "3-day",
  1: "1-day",
};

const getDueStage = (eventDate: string, today: string) =>
  STAGE_BY_DAYS_LEFT[
    differenceInCalendarDays(parseISO(eventDate), parseISO(today))
  ];

const sheetEventKey = (schedule: ScheduledInvitation) => {
  const sheet = parseSheetUrl(schedule.sheetUrl);
  return `${sheet?.sheetId}:${sheet?.gid}:${schedule.invitation.date}`;
};

/**
 * One record per sheet and event day: a "Send now" followed by a schedule on the
 * same sheet would otherwise remind every guest twice. The oldest record wins.
 */
const uniqueBySheetEvent = (schedules: ScheduledInvitation[]) => {
  const byKey = new Map<string, ScheduledInvitation>();
  [...schedules]
    .sort((a, b) => a.createdAt.localeCompare(b.createdAt))
    .forEach((schedule) => {
      const key = sheetEventKey(schedule);
      if (!byKey.has(key)) byKey.set(key, schedule);
    });
  return [...byKey.values()];
};

interface ReminderContext {
  schedule: ScheduledInvitation;
  stage: ReminderStage;
  sheet: SheetRef;
  fields: InvitationFields;
  forecast: EventForecast | null;
}

const sendReminderGroup = async (
  { schedule, stage, sheet, fields, forecast }: ReminderContext,
  emails: string[],
) => {
  const results = await Promise.allSettled(
    emails.map((email) => {
      const links = getRsvpLinks(
        { ...sheet, fields, baseUrl: schedule.baseUrl, test: false },
        email,
      );
      return sendZeptoMail({
        recipient: email,
        ...renderEventReminderEmail(stage, fields, forecast, links.decline),
        clientReference: `event-reminder-${schedule.id}-${stage}`,
      });
    }),
  );

  return emails.filter((email, index) => {
    const result = results[index];
    if (result.status === "rejected") {
      console.error(`${stage} reminder to ${email} failed:`, result.reason);
    }
    return result.status === "fulfilled";
  });
};

/** Saves progress after every group, so a run cut short never resends. */
const runReminder = async (
  schedule: ScheduledInvitation,
  stage: ReminderStage,
  stopAt: number,
): Promise<ReminderRunSummary> => {
  const sheet = parseSheetUrl(schedule.sheetUrl);
  if (!sheet) throw new Error("The invitation's sheet link is invalid.");

  const alreadySent = new Set(schedule.remindersSent?.[stage] ?? []);
  const pending = (await listConfirmedEmails(sheet)).filter(
    (email) => !alreadySent.has(email),
  );

  const fields = toInvitationFields(schedule.invitation);
  const context: ReminderContext = {
    schedule,
    stage,
    sheet,
    fields,
    forecast: pending.length
      ? await loadEventForecast(fields.location, fields.date)
      : null,
  };

  let record = schedule;
  let sent = 0;
  let handled = 0;

  for (const group of chunk(pending, SEND_CONCURRENCY)) {
    if (Date.now() >= stopAt) break;

    const delivered = await sendReminderGroup(context, group);
    record = {
      ...record,
      remindersSent: {
        ...record.remindersSent,
        [stage]: [...(record.remindersSent?.[stage] ?? []), ...delivered],
      },
    };
    if (delivered.length) await writeSchedule(record);

    sent += delivered.length;
    handled += group.length;
  }

  return {
    id: schedule.id,
    title: schedule.invitation.title,
    stage,
    sent,
    failed: handled - sent,
    remaining: pending.length - handled,
  };
};

/** Emails confirmed guests 3 days and 1 day before each saved invitation's event. */
export const runEventReminders = async (
  stopAt: number,
  today = todayInMailerZone(),
) => {
  const schedules = uniqueBySheetEvent(
    (await listSchedules()).filter(
      (schedule) => schedule.status !== "cancelled" && schedule.invitation.date,
    ),
  );
  const summaries: ReminderRunSummary[] = [];

  for (const schedule of schedules) {
    const stage = getDueStage(schedule.invitation.date, today);
    if (!stage) continue;
    if (Date.now() >= stopAt) break;

    try {
      summaries.push(await runReminder(schedule, stage, stopAt));
    } catch (error) {
      console.error(`${stage} reminders for ${schedule.id} failed:`, error);
      summaries.push({
        id: schedule.id,
        title: schedule.invitation.title,
        stage,
        sent: 0,
        failed: 0,
        remaining: 0,
        error: error instanceof Error ? error.message : "The run failed.",
      });
    }
  }

  return summaries;
};
