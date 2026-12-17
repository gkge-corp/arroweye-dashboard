import { Workflow } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import type { InvitationDetail, InvitationFlow } from "@/types/chaser-invitations";
import { ICONS } from "../../automations/_components/step-icons";
import { cardClassName } from "../../_components/field-classes";
import { CardLinkRow } from "./card-link-row";

const STATUS: Record<InvitationFlow["status"], { label: string; className: string }> = {
  published: { label: "On", className: "bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300" },
  paused: { label: "Paused", className: "bg-amber-50 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300" },
  draft: { label: "Draft", className: "bg-zinc-100 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-400" },
};

const days = (count: number) => `${count} day${count === 1 ? "" : "s"}`;

function startsWhen({ type, days: count, answer }: InvitationFlow["trigger"]) {
  if (type === "guest_added") return "When a guest is added to the sheet";
  if (type === "guest_responded") return answer === "declined" ? "When a guest declines" : "When a guest accepts";
  if (type === "event_coming_up" && count === 0) return "On the day of the event";
  if (type === "event_coming_up") return `${days(count ?? 1)} before the event`;
  if (type === "event_finished") return `${days(count ?? 1)} after the event`;
  return "Not set up yet";
}

/** The event's name is already the page title, so "Invite guests: RIRIARAI" reads better without it. */
const shortName = (name: string, eventTitle: string) => (name.endsWith(`: ${eventTitle}`) ? name.slice(0, -eventTitle.length - 2) : name);

function AutomationRow({ flow, eventTitle }: { flow: InvitationFlow; eventTitle: string }) {
  const status = STATUS[flow.status];
  return (
    <CardLinkRow
      href={`/chaser/automations/${flow.id}`}
      icon={ICONS[flow.trigger.type ?? ""] ?? Workflow}
      title={shortName(flow.name, eventTitle)}
      badge={<Badge className={status.className}>{status.label}</Badge>}
    >
      <span className="block truncate text-[12px] text-zinc-500">{startsWhen(flow.trigger)}</span>
      {flow.failed_guests > 0 && (
        <span className="block text-[12px] font-medium text-destructive">
          Failed for {flow.failed_guests} guest{flow.failed_guests === 1 ? "" : "s"}
        </span>
      )}
    </CardLinkRow>
  );
}

/** What Chaser sends to the invitation's guests, and when. */
export function InvitationAutomations({ invitation }: { invitation: InvitationDetail }) {
  const { flows } = invitation;
  return (
    <section className={cn(cardClassName, "pb-2")}>
      <h2 className="text-[15px] font-semibold">Automations</h2>
      <p className="mb-2 text-[12px] text-zinc-500">Emails guests get on their own. Open one to edit it.</p>
      {flows.length ? (
        <ul className="-mx-2">
          {flows.map((flow) => (
            <AutomationRow key={flow.id} flow={flow} eventTitle={invitation.title} />
          ))}
        </ul>
      ) : (
        <p className="pb-2 text-[13px] text-zinc-500">No automations, so nothing is sent on its own.</p>
      )}
    </section>
  );
}
