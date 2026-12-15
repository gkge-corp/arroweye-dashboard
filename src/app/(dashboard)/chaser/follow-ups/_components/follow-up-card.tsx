"use client";

import { format, formatDistanceToNow, parseISO } from "date-fns";
import { Pause, Play, ShieldAlert, CircleCheck } from "lucide-react";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import { todayInMailerZone } from "@/lib/mailer/schedule-dates";
import { cn } from "@/lib/utils";
import type { FollowUp, FollowUpAction, FollowUpEvent, FollowUpState, ReplyAnswer } from "@/types/chaser";
import { DatePicker } from "../../_components/date-picker";

const STATE_BADGES: Record<FollowUpState, { label: string; tone: string }> = {
  active: { label: "Active", tone: "bg-brand-50 text-brand-700 dark:bg-brand-500/15 dark:text-brand-300" },
  paused: { label: "Paused", tone: "bg-amber-50 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300" },
  resolved: { label: "Resolved", tone: "bg-zinc-100 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300" },
};

const REPLY_LABELS: Record<ReplyAnswer, string> = { done: "Done", new_date: "New date", blocked: "Blocked", other: "Wrote back" };

const ACTOR_LABELS: Record<FollowUpEvent["actor"], string> = { chaser: "Chaser", owner: "Owner", user: "Team" };

const ago = (iso: string) => formatDistanceToNow(new Date(iso), { addSuffix: true });
const day = (isoDate: string | null) => (isoDate ? format(parseISO(isoDate), "d MMM yyyy") : "—");

function Fact({ label, value }: { label: string; value: string }) {
  return (
    <div className="min-w-0">
      <dt className="text-[11px] font-medium uppercase tracking-wide text-zinc-400">{label}</dt>
      <dd className="truncate text-[13px] text-zinc-800 dark:text-zinc-200">{value}</dd>
    </div>
  );
}

function OwnerLine({ followUp, onAct, disabled }: { followUp: FollowUp; onAct: (action: FollowUpAction) => void; disabled: boolean }) {
  const { owner, owner_email } = followUp.task;
  return (
    <div className="flex flex-wrap items-center gap-2 text-[13px]">
      <span className="text-zinc-700 dark:text-zinc-300">
        {owner ?? "No owner"}
        {owner_email && <span className="text-zinc-500"> · {owner_email}</span>}
      </span>
      {followUp.outside_team && !followUp.allow_external && (
        <>
          <span className="flex items-center gap-1 rounded-full bg-amber-50 px-2 py-0.5 text-[11px] font-medium text-amber-700 dark:bg-amber-500/15 dark:text-amber-300">
            <ShieldAlert className="size-3" /> Outside the team, not emailed
          </span>
          <Button variant="outline" size="sm" className="h-7 text-[12px]" disabled={disabled} onClick={() => onAct("allow_external")}>
            Allow emails
          </Button>
        </>
      )}
      {followUp.outside_team && followUp.allow_external && (
        <>
          <span className="rounded-full bg-zinc-100 px-2 py-0.5 text-[11px] font-medium text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300">
            Outside the team, emails allowed
          </span>
          <Button variant="ghost" size="sm" className="h-7 text-[12px]" disabled={disabled} onClick={() => onAct("block_external")}>
            Stop
          </Button>
        </>
      )}
    </div>
  );
}

function History({ events }: { events: FollowUpEvent[] }) {
  if (events.length === 0) return null;
  return (
    <Accordion type="single" collapsible>
      <AccordionItem value="history" className="border-none">
        <AccordionTrigger className="py-1.5 text-[12px] font-medium text-zinc-500 hover:no-underline">History ({events.length})</AccordionTrigger>
        <AccordionContent>
          <ol className="space-y-1.5">
            {events.map((event) => (
              <li key={event.id} className="flex gap-2 text-[12px]">
                <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-brand-500" />
                <span className="min-w-0 text-zinc-700 dark:text-zinc-300">
                  {event.detail}
                  <span className="text-zinc-400">
                    {" "}
                    · {ACTOR_LABELS[event.actor]} · {ago(event.created_at)}
                  </span>
                </span>
              </li>
            ))}
          </ol>
        </AccordionContent>
      </AccordionItem>
    </Accordion>
  );
}

interface FollowUpCardProps {
  followUp: FollowUp;
  isBusy: boolean;
  onAct: (action: FollowUpAction, date?: string) => void;
}

export function FollowUpCard({ followUp, isBusy, onAct }: FollowUpCardProps) {
  const badge = STATE_BADGES[followUp.state];
  const { task } = followUp;
  const lastReply = followUp.last_response && followUp.last_response_at ? `${REPLY_LABELS[followUp.last_response]} · ${ago(followUp.last_response_at)}` : "None yet";

  return (
    <li className="space-y-3 rounded-xl bg-zinc-50 p-4 dark:bg-zinc-900">
      <div className="flex flex-wrap items-start gap-3">
        <div className="min-w-0 flex-1">
          <p className="truncate text-[15px] font-medium">
            <span className="text-zinc-500">{task.task_id}</span> · {task.title}
          </p>
          <p className="text-[12px] text-zinc-500">
            {followUp.project.title} · {task.status}
          </p>
        </div>
        <span className={cn("rounded-full px-2 py-0.5 text-[12px] font-medium", badge.tone)}>{badge.label}</span>
      </div>

      <OwnerLine followUp={followUp} onAct={onAct} disabled={isBusy} />

      <dl className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Fact label="Next follow-up" value={day(task.next_follow_up_date)} />
        <Fact label="Committed to" value={day(followUp.commitment)} />
        <Fact label="Last emailed" value={followUp.last_sent_at ? ago(followUp.last_sent_at) : "Not yet"} />
        <Fact label="Last reply" value={lastReply} />
      </dl>

      <div className="flex flex-wrap items-center gap-2">
        {followUp.state === "active" ? (
          <Button variant="outline" size="sm" disabled={isBusy} onClick={() => onAct("pause")}>
            <Pause /> Pause
          </Button>
        ) : (
          <Button variant="outline" size="sm" disabled={isBusy} onClick={() => onAct("resume")}>
            <Play /> Resume
          </Button>
        )}
        <DatePicker value="" min={todayInMailerZone()} placeholder="Reschedule" disabled={isBusy} onChange={(date) => onAct("reschedule", date)} className="h-8 w-40 text-[13px]" />
        {followUp.state !== "resolved" && (
          <Button variant="ghost" size="sm" disabled={isBusy} onClick={() => onAct("resolve")}>
            <CircleCheck /> Resolve
          </Button>
        )}
      </div>

      <History events={followUp.history} />
    </li>
  );
}
