"use client";

import { format, parseISO } from "date-fns";
import { CalendarX, ChevronDown, Clock, ExternalLink, MailQuestion, OctagonX, Pause, Sheet, ShieldAlert, TriangleAlert, UserX } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";
import type { AttentionItem, AttentionKind, FollowUpAction } from "@/types/chaser";
import { DatePicker } from "../../_components/date-picker";

const KIND_STYLES: Record<AttentionKind, { icon: typeof Clock; tone: string }> = {
  blocked: { icon: OctagonX, tone: "bg-red-50 text-red-600 dark:bg-red-500/15 dark:text-red-300" },
  overdue: { icon: CalendarX, tone: "bg-red-50 text-red-600 dark:bg-red-500/15 dark:text-red-300" },
  no_reply: { icon: MailQuestion, tone: "bg-amber-50 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300" },
  outside_team: { icon: ShieldAlert, tone: "bg-amber-50 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300" },
  failed_run: { icon: TriangleAlert, tone: "bg-amber-50 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300" },
  sync_issue: { icon: Sheet, tone: "bg-zinc-100 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300" },
  missing_owner: { icon: UserX, tone: "bg-zinc-100 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300" },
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

const taskLine = (task: NonNullable<AttentionItem["task"]>) =>
  [task.owner ?? "No owner", task.due_date && `due ${format(parseISO(task.due_date), "d MMM")}`].filter(Boolean).join(" · ");

interface AttentionCardProps {
  item: AttentionItem;
  isBusy: boolean;
  onAct: (action: FollowUpAction, date?: string) => void;
  onSnooze: (days: number) => void;
}

export function AttentionCard({ item, isBusy, onAct, onSnooze }: AttentionCardProps) {
  const style = KIND_STYLES[item.kind];
  const Icon = style.icon;

  return (
    <li className="flex flex-wrap items-start gap-3 rounded-xl bg-zinc-50 p-4 dark:bg-zinc-900">
      <span className={cn("flex size-9 shrink-0 items-center justify-center rounded-lg", style.tone)}>
        <Icon className="size-4" />
      </span>

      <div className="min-w-0 flex-1 space-y-0.5">
        <p className="text-[14px] font-medium">{item.title}</p>
        {item.task && (
          <p className="truncate text-[13px] text-zinc-700 dark:text-zinc-300">
            <span className="text-zinc-500">{item.task.task_id}</span> · {item.task.title}
          </p>
        )}
        <p className="text-[12px] text-zinc-500">
          {item.project.title}
          {item.task && ` · ${taskLine(item.task)}`}
        </p>
        {item.detail && <p className="pt-1 text-[13px] text-zinc-600 dark:text-zinc-400">{item.detail}</p>}
      </div>

      <div className="flex w-full flex-wrap items-center justify-end gap-2 sm:w-auto">
        {item.kind === "outside_team" && (
          <Button variant="outline" size="sm" disabled={isBusy} onClick={() => onAct("allow_external")}>
            Allow emails
          </Button>
        )}
        {item.task && RESCHEDULABLE.includes(item.kind) && (
          <DatePicker value="" placeholder="Follow up on…" disabled={isBusy} onChange={(date) => onAct("reschedule", date)} className="h-8 w-40 text-[13px]" />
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
