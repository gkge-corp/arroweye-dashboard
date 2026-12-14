import { addDays, format, parseISO } from "date-fns";

import type { EventForecast } from "@/lib/mailer/event-forecast";
import { escapeHtml } from "@/lib/mailer/html-text";
import {
  FOOTER_LOGO,
  formatInvitationDate,
  formatInvitationTime,
} from "@/lib/mailer/invitation-template";
import { MAILER_TIME_ZONE } from "@/lib/mailer/schedule-dates";
import type { ReminderStage } from "@/types/mailer";

const FONT = "Avenir,'DM Sans',Futura,Helvetica,Arial,sans-serif";
const CONTACT_EMAIL = "home@arroweye.pro";
const LINE = "1px solid #e8e0d2";

export interface RsvpEventDetails {
  title: string;
  /** yyyy-mm-dd; the rest are empty on links sent before they were added. */
  date?: string;
  startTime?: string;
  endTime?: string;
  location?: string;
  host?: string;
  description?: string;
}

interface EmailCopy {
  subject: string;
  pageTitle: string;
  heading: string;
  intro: string;
  calloutLabel: string;
  calloutTitle: string;
}

const confirmationCopy = (title: string): EmailCopy => ({
  subject: `You're confirmed: ${title}`,
  pageTitle: "RSVP Confirmed",
  heading: "Your RSVP is confirmed",
  intro:
    "Thank you for responding. Your acceptance has been recorded and your seat at the event is confirmed. Here are the details to keep handy as you prepare for the day.",
  calloutLabel: "Attendance confirmed",
  calloutTitle: "We look forward to welcoming you.",
});

const reminderCopy = (stage: ReminderStage, title: string): EmailCopy => {
  const isTomorrow = stage === "1-day";
  return {
    subject: isTomorrow ? `Tomorrow: ${title}` : `3 days to go: ${title}`,
    pageTitle: "Event Reminder",
    heading: isTomorrow ? "See you tomorrow" : "See you in 3 days",
    intro: `A quick reminder that ${title} is ${isTomorrow ? "tomorrow" : "in 3 days"}. Here are the details and the latest forecast so you can plan your day.`,
    calloutLabel: "Your seat is confirmed",
    calloutTitle: "We look forward to welcoming you.",
  };
};

const label = (value: string, marginBottom = 4) =>
  `<div style="font-size:12px;line-height:18px;font-weight:bold;color:#8a795d;margin-bottom:${marginBottom}px">${value}</div>`;

const sectionLabel = (value: string, marginBottom: number) =>
  `<div style="font-size:12px;line-height:18px;font-weight:bold;letter-spacing:.12em;text-transform:uppercase;color:#8a7048;margin-bottom:${marginBottom}px">${value}</div>`;

const value = (text: string) =>
  `<div style="font-size:15px;line-height:21px;font-weight:bold;color:#202820">${escapeHtml(text)}</div>`;

const multilineValue = (text: string) =>
  `<div style="font-size:14px;line-height:21px;color:#202820">${escapeHtml(text).replace(/\n/g, "<br>")}</div>`;

const fullRow = (content: string) =>
  `<tr><td colspan="2" valign="top" style="padding:12px 0;border-top:${LINE}">${content}</td></tr>`;

const pairRow = (left: string, right: string) =>
  `<tr><td valign="top" width="50%" style="width:50%;padding:12px 18px 12px 0;border-top:${LINE};border-right:${LINE}">${left}</td><td valign="top" width="50%" style="width:50%;padding:12px 0 12px 18px;border-top:${LINE}">${right}</td></tr>`;

const forecastTile = (name: string, reading: string) =>
  `<td width="25%" valign="top" style="width:25%;background:#f5f1e8;border-radius:9px;padding:9px 7px"><div style="font-size:9px;line-height:13px;font-weight:bold;color:#8a795d;text-transform:uppercase;letter-spacing:.4px">${name}</div><div style="font-size:15px;line-height:20px;font-weight:bold;color:#202820;margin-top:2px">${reading}</div></td>`;

const forecastHtml = (forecast: EventForecast, date: string) => {
  const day = format(parseISO(date), "MMMM d");

  return `${label("WEATHER FORECAST", 8)}
<table role="presentation" border="0" cellpadding="0" cellspacing="0" width="100%" style="width:100%;border-collapse:collapse"><tr>
<td width="46" valign="middle" style="width:46px;padding:0 12px 0 0"><div style="width:40px;height:40px;line-height:40px;text-align:center;background:#f3eee3;border-radius:12px;font-size:22px">${forecast.icon}</div></td>
<td valign="middle" style="padding:0"><div style="font-size:15px;line-height:20px;font-weight:bold;color:#202820">${day} forecast</div><div style="font-size:12px;line-height:18px;color:#65685f">${escapeHtml(forecast.place)}</div></td>
</tr></table>
<table role="presentation" border="0" cellpadding="0" cellspacing="0" width="100%" style="width:100%;margin-top:10px;border-collapse:separate;border-spacing:5px 0"><tr>
${forecastTile("High", `${forecast.high}°C`)}${forecastTile("Low", `${forecast.low}°C`)}${forecastTile("Rain", `${forecast.rainChance}%`)}${forecastTile("Wind", `${forecast.windKmh} km/h`)}
</tr></table>`;
};

const detailsHtml = (
  event: RsvpEventDetails,
  forecast: EventForecast | null,
) => {
  const date = event.date ? formatInvitationDate(event.date) : "";
  const time = formatInvitationTime({
    startTime: event.startTime ?? "",
    endTime: event.endTime ?? "",
  });

  const rows = [
    event.host
      ? pairRow(
          `${label("EVENT NAME")}${value(event.title)}`,
          `${label("HOST NAME")}${value(event.host)}`,
        )
      : fullRow(`${label("EVENT NAME")}${value(event.title)}`),
    event.description
      ? fullRow(
          `${label("EVENT DESCRIPTION")}${multilineValue(event.description)}`,
        )
      : "",
    date
      ? pairRow(
          `${label("DATE")}${value(date)}`,
          `${label("TIME")}${value(time || "—")}`,
        )
      : "",
    event.location
      ? fullRow(`${label("LOCATION")}${value(event.location)}`)
      : "",
    forecast && event.date ? fullRow(forecastHtml(forecast, event.date)) : "",
    fullRow(
      `${label("STATUS")}<div style="font-size:15px;line-height:22px;font-weight:bold;color:#202820"><span style="display:inline-block;width:8px;height:8px;background:#2f8f46;border-radius:50%;vertical-align:middle;margin:0 7px 1px 0"></span>Confirmed</div>`,
    ),
  ];

  return `<div style="margin-top:15px">${sectionLabel("Event details", 10)}
<table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%" style="border-bottom:${LINE};border-collapse:collapse">
${rows.join("")}
</table></div>`;
};

const cancelMailto = (event: RsvpEventDetails) => {
  const body = [
    "Hello,",
    "",
    "I can no longer attend and would like to cancel my RSVP.",
    "",
    `Event: ${event.title}`,
    event.date ? `Date: ${formatInvitationDate(event.date)}` : undefined,
    event.location ? `Location: ${event.location}` : undefined,
    "",
    "Thank you.",
  ]
    .filter((line) => line !== undefined)
    .join("\n");

  return `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(`Cancel RSVP: ${event.title}`)}&body=${encodeURIComponent(body)}`;
};

const step = (number: string, title: string, text: string, last = false) =>
  `<div style="padding:16px 0;${last ? "" : `border-bottom:${LINE}`}"><table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%"><tr>
<td valign="top" width="38" style="padding-right:12px"><div style="font-size:12px;line-height:18px;font-weight:bold;color:#9a8b70">${number}</div></td>
<td valign="top"><div style="font-size:15px;line-height:21px;font-weight:bold;color:#202820">${title}</div><div style="font-size:13px;line-height:20px;color:#65685f;margin-top:4px">${text}</div></td>
</tr></table></div>`;

const linkStyle = "color:#202820;font-weight:bold;text-decoration:underline";

const cancelStepText = (event: RsvpEventDetails, declineUrl?: string) =>
  declineUrl
    ? `If something changes and you can no longer attend, <a href="${escapeHtml(declineUrl)}" style="${linkStyle}">let us know here</a> so we can free up your seat.`
    : `If something changes and you can no longer attend, email <a href="${escapeHtml(cancelMailto(event))}" style="${linkStyle}">${CONTACT_EMAIL}</a> and we’ll update your RSVP.`;

const nextStepsHtml = (event: RsvpEventDetails, declineUrl?: string) =>
  `<div style="margin-top:44px">${sectionLabel("Your next steps", 16)}<div style="border-top:${LINE}">
${step("01", "🚗 Arrive early", "Please plan to arrive ahead of the start time so you can check in and get settled.")}
${step("02", "🌧️ Check weather &amp; traffic", "Review the latest weather and traffic conditions before setting out.")}
${step("03", "🔄 Can’t make it?", cancelStepText(event, declineUrl), true)}
</div></div>`;

/** Google Calendar wants local times plus a zone; events without a start time are all-day. */
const calendarUrl = (event: RsvpEventDetails & { date: string }) => {
  const day = event.date.replace(/-/g, "");
  const stamp = (time: string) => `${day}T${time.replace(":", "")}00`;
  const dates = event.startTime
    ? `${stamp(event.startTime)}/${stamp(event.endTime || event.startTime)}`
    : `${day}/${format(addDays(parseISO(event.date), 1), "yyyyMMdd")}`;

  const url = new URL("https://calendar.google.com/calendar/r/eventedit");
  url.searchParams.set("text", event.title);
  url.searchParams.set("dates", dates);
  url.searchParams.set("ctz", MAILER_TIME_ZONE);
  if (event.location) url.searchParams.set("location", event.location);
  return url.toString();
};

const button = (href: string, text: string, primary: boolean) =>
  `<div style="padding-top:12px"><a href="${escapeHtml(href)}" style="display:inline-block;min-width:200px;box-sizing:border-box;text-align:center;background:${primary ? "#203b2d" : "#fffdf8"};color:${primary ? "#fff" : "#203b2d"};border:1px solid #203b2d;text-decoration:none;font-size:15px;line-height:20px;font-weight:bold;padding:13px 24px;border-radius:999px;letter-spacing:.02em">${text}</a></div>`;

const buttonsHtml = (event: RsvpEventDetails, declineUrl?: string) => {
  const buttons = [
    event.date
      ? button(
          calendarUrl({ ...event, date: event.date }),
          "Add to Calendar",
          true,
        )
      : "",
    declineUrl ? button(declineUrl, "Can’t make it?", false) : "",
  ].join("");

  return buttons
    ? `<div style="margin-top:36px;border-top:${LINE};padding-top:16px;text-align:center">${buttons}</div>`
    : "";
};

const renderHtml = (
  event: RsvpEventDetails,
  forecast: EventForecast | null,
  copy: EmailCopy,
  declineUrl?: string,
) => `<!DOCTYPE html>
<html lang="en"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="color-scheme" content="light"><title>${copy.pageTitle} | Showtime</title></head>
<body style="background-color:#f3f0e8;font-family:${FONT};margin:0;padding:0;-webkit-font-smoothing:antialiased;color:#292d27">
<div style="max-width:600px;margin:40px auto;padding:28px 24px;background-color:#fffdf8;border-radius:4px;text-align:left;border-top:4px solid #b69a68;border-left:1px solid #e7dfd0;border-right:1px solid #e7dfd0;border-bottom:1px solid #e7dfd0">
<div style="margin-bottom:30px;padding-bottom:18px;border-bottom:${LINE}"><img src="${FOOTER_LOGO}" alt="Showtime" width="170" style="display:block;width:170px;max-width:100%;height:auto"></div>
<div style="font-size:25px;line-height:32px;font-weight:bold;color:#203126">${escapeHtml(copy.heading)}</div>
<p style="font-size:15px;color:#5d625a;line-height:1.7">${escapeHtml(copy.intro)}</p>
<div style="margin:22px 0 26px;padding:18px 20px;background:#f2f0e7;border:1px solid #ded4c1;border-left:3px solid #8b7652;border-radius:3px">
<div style="font-size:11px;line-height:16px;font-weight:bold;letter-spacing:.14em;text-transform:uppercase;color:#8a7048;margin-bottom:6px">${copy.calloutLabel}</div>
<div style="font-size:16px;line-height:23px;font-weight:bold;color:#203126">${copy.calloutTitle}</div>
<div style="font-size:13px;line-height:20px;color:#65685f;margin-top:4px">Keep this email for your event information${event.date ? " and use the calendar link below to save the date" : ""}.</div>
</div>
${detailsHtml(event, forecast)}
${nextStepsHtml(event, declineUrl)}
${buttonsHtml(event, declineUrl)}
<br></div></body></html>`;

const renderText = (
  event: RsvpEventDetails,
  forecast: EventForecast | null,
  copy: EmailCopy,
  declineUrl?: string,
) => {
  const time = formatInvitationTime({
    startTime: event.startTime ?? "",
    endTime: event.endTime ?? "",
  });

  return [
    copy.heading,
    "",
    copy.intro,
    "",
    `Event: ${event.title}`,
    event.host ? `Host: ${event.host}` : undefined,
    event.description ? `About: ${event.description}` : undefined,
    event.date ? `Date: ${formatInvitationDate(event.date)}` : undefined,
    time ? `Time: ${time}` : undefined,
    event.location ? `Location: ${event.location}` : undefined,
    forecast
      ? `Forecast: high ${forecast.high}°C, low ${forecast.low}°C, ${forecast.rainChance}% chance of rain, wind ${forecast.windKmh} km/h`
      : undefined,
    "",
    declineUrl
      ? `Can't make it? Let us know: ${declineUrl}`
      : `Can't make it? Email ${CONTACT_EMAIL} and we'll update your RSVP.`,
  ]
    .filter((line) => line !== undefined)
    .join("\n");
};

const renderEmail = (
  event: RsvpEventDetails,
  forecast: EventForecast | null,
  copy: EmailCopy,
  declineUrl?: string,
) => ({
  subject: copy.subject,
  text: renderText(event, forecast, copy, declineUrl),
  html: renderHtml(event, forecast, copy, declineUrl),
});

export const renderRsvpThankYouEmail = (
  event: RsvpEventDetails,
  forecast: EventForecast | null,
) => renderEmail(event, forecast, confirmationCopy(event.title));

export const renderEventReminderEmail = (
  stage: ReminderStage,
  event: RsvpEventDetails,
  forecast: EventForecast | null,
  declineUrl: string,
) => renderEmail(event, forecast, reminderCopy(stage, event.title), declineUrl);
