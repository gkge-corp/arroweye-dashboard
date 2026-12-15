"use client";

import { format, parseISO } from "date-fns";
import { CalendarX, ChevronDown, Clock, ExternalLink, MailQuestion, OctagonX, Pause, Sheet, ShieldAlert, TriangleAlert, UserX } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { todayInMailerZone } from "@/lib/mailer/schedule-dates";
import { cn } from "@/lib/utils";
import type { AttentionItem, AttentionKind, FollowUpAction } from "@/types/chaser";
import { DatePicker } from "../../_components/date-picker";

const TONES = {
  red: { icon: "bg-red-50 text-red-600 dark:bg-red-500/15 dark:text-red-300", label: "text-red-600 dark:text-red-300" },
  amber: { icon: "bg-amber-50 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300", label: "text-amber-700 dark:text-amber-300" },
  zinc: { icon: "bg-zinc-100 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300", label: "text-zinc-600 dark:text-zinc-300" },
};

const KIND_STYLES: Record<AttentionKind, { icon: typeof Clock; tone: keyof typeof TONES }> = {
  blocked: { icon: OctagonX, tone: "red" },
  overdue: { icon: CalendarX, tone: "red" },
  no_reply: { icon: MailQuestion, tone: "amber" },
  outside_team: { icon: ShieldAlert, tone: "amber" },
  failed_run: { icon: TriangleAlert, tone: "amber" },
  sync_issue: { icon: Sheet, tone: "zinc" },
  missing_owner: { icon: UserX, tone: "zinc" },
};

// Kinds a new follow-up date settles: Chaser checks back on that date instead.
const RESCHEDULABLE: AttentionKind[] = ["blocked", "overdue", "no_reply"];

const SNOOZE_OPTIONS = [
  { days: 1, label: "1 day" },
  { days: 3, label: "3 days" },
  { days: 7, label: "1 week" },
];

function SnoozeMenu({ disabled, onSnooze }: { disabled: boolean; onSnooze: (days: number) => void }) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild disabled={disabled}>
        <Button variant="ghost" size="sm">
          <Clock /> Snooze <ChevronDown className="size-3" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        {SNOOZE_OPTIONS.map((option) => (
          <DropdownMenuItem key={option.days} className="text-[13px]" onSelect={() => onSnooze(option.days)}>
            {option.label}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

function ItemLink({ link }: { link: NonNullable<AttentionItem["link"]> }) {
  const external = link.href.startsWith("http");
  return (
    <Button asChild variant="outline" size="sm">
      {external ? (
        <a href={link.href} target="_blank" rel="noopener noreferrer">
          {link.label} <ExternalLink />
        </a>
      ) : (
        <Link href={link.href}>{link.label}</Link>
      )}
    </Button>
  );
}

const metaLine = ({ project, task }: AttentionItem) =>
  [
    project.title,
    task?.owner && `Owner: ${task.owner}`,
    task?.due_date && `Due ${format(parseISO(task.due_date), "d MMM")}`,
    task?.task_id,
  ]
    .filter(Boolean)
    .join(" · ");

interface AttentionCardProps {
  item: AttentionItem;
  isBusy: boolean;
  onAct: (action: FollowUpAction, date?: string) => void;
  onSnooze: (days: number) => void;
}

export function AttentionCard({ item, isBusy, onAct, onSnooze }: AttentionCardProps) {
  const { icon: Icon, tone } = KIND_STYLES[item.kind];

  return (
    <li className="flex flex-wrap items-start gap-3 rounded-xl bg-zinc-50 p-4 dark:bg-zinc-900">
      <span className={cn("flex size-9 shrink-0 items-center justify-center rounded-lg", TONES[tone].icon)}>
        <Icon className="size-4" />
      </span>

      <div className="min-w-0 flex-1 space-y-1">
        {item.task && <p className={cn("text-[13px] font-medium", TONES[tone].label)}>{item.title}</p>}
        <p className="text-[15px] font-medium">{item.task?.title ?? item.title}</p>
        {item.detail && <p className="text-[14px] text-zinc-700 dark:text-zinc-300">{item.detail}</p>}
        <p className="pt-0.5 text-[13px] text-zinc-500 dark:text-zinc-400">{metaLine(item)}</p>
      </div>

      <div className="flex w-full flex-wrap items-center justify-end gap-2 sm:w-auto">
        {item.kind === "outside_team" && (
          <Button variant="outline" size="sm" disabled={isBusy} onClick={() => onAct("allow_external")}>
            Allow emails
          </Button>
        )}
        {item.task && RESCHEDULABLE.includes(item.kind) && (
          <DatePicker value="" min={todayInMailerZone()} placeholder="Set follow-up date" disabled={isBusy} onChange={(date) => onAct("reschedule", date)} className="h-8 w-44 text-[13px]" />
        )}
        {item.kind === "no_reply" && (
          <Button variant="ghost" size="sm" disabled={isBusy} onClick={() => onAct("pause")}>
            <Pause /> Pause
          </Button>
        )}
        {item.link && <ItemLink link={item.link} />}
        <SnoozeMenu disabled={isBusy} onSnooze={onSnooze} />
      </div>
    </li>
  );
}
