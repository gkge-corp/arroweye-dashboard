"use client";

import { ChevronRight, Plus, Search } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { meetingStage, useMeetings, type MeetingFilter, type MeetingStage } from "@/hooks/chaser/use-meetings";
import { useNewMeeting } from "@/hooks/chaser/use-new-meeting";
import { cn } from "@/lib/utils";
import { MeetingsListSkeleton } from "./chaser-skeletons";
import type { MeetingListItem } from "@/types/chaser";
import { MinutesDropZone } from "./minutes-drop-zone";
import { NewMeetingForm } from "./new-meeting-form";

const FILTERS: { value: MeetingFilter; label: string }[] = [
  { value: "all", label: "All" },
  { value: "review", label: "Needs review" },
  { value: "unread", label: "Not read yet" },
  { value: "approved", label: "Approved" },
];

const STAGE: Record<MeetingStage, { label: string; tone: string }> = {
  unread: { label: "Not read yet", tone: "bg-zinc-100 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300" },
  review: { label: "Needs review", tone: "bg-amber-50 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300" },
  approved: { label: "Approved", tone: "bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300" },
};

const RECAP_LABEL: Record<MeetingListItem["recap_status"], string | null> = {
  none: null,
  draft: "Recap drafted",
  approved: "Recap approved",
  sent: "Recap sent",
};

function DateBlock({ date }: { date: string }) {
  const value = new Date(`${date}T00:00:00`);
  return (
    <div className="flex w-12 shrink-0 flex-col items-center rounded-lg bg-zinc-50 py-1.5 dark:bg-zinc-900">
      <span className="text-[10px] font-medium uppercase text-zinc-500">{value.toLocaleDateString(undefined, { month: "short" })}</span>
      <span className="text-[18px] font-semibold leading-none tabular-nums">{value.getDate()}</span>
    </div>
  );
}

function actionsSummary({ pending, approved }: MeetingListItem["actions"]) {
  if (pending + approved === 0) return "No tasks found";
  const parts = [pending > 0 && `${pending} to review`, approved > 0 && `${approved} approved`].filter(Boolean);
  return parts.join(" · ");
}

function MeetingRow({ meeting }: { meeting: MeetingListItem }) {
  const stage = STAGE[meetingStage(meeting)];
  const recap = RECAP_LABEL[meeting.recap_status];

  return (
    <li>
      <Link
        href={`/chaser/meetings/${encodeURIComponent(meeting.meeting_id)}`}
        className="group flex items-center gap-4 rounded-xl px-3 py-3 transition-colors hover:bg-zinc-50 dark:hover:bg-zinc-900"
      >
        <DateBlock date={meeting.meeting_date} />
        <div className="min-w-0 flex-1">
          <p className="truncate text-[14px] font-medium">{meeting.projects.map((project) => project.title).join(", ")}</p>
          <p className="truncate text-[12px] text-zinc-500">
            <span className="tabular-nums">{meeting.meeting_id}</span> · <span className="capitalize">{meeting.meeting_type}</span>
            {meeting.status !== "draft" && <> · {actionsSummary(meeting.actions)}</>}
          </p>
        </div>
        <div className="hidden items-center gap-2 sm:flex">
          {recap && <span className="text-[12px] text-zinc-500">{recap}</span>}
          <span className={cn("rounded-full px-2 py-0.5 text-[12px] font-medium", stage.tone)}>{stage.label}</span>
        </div>
        <ChevronRight className="size-4 shrink-0 text-zinc-300 transition-transform group-hover:translate-x-0.5 group-hover:text-zinc-500" />
      </Link>
    </li>
  );
}

function NewMeetingButton() {
  return (
    <Button asChild size="lg" className="h-10 px-4">
      <Link href="/chaser/meetings/new">
        <Plus /> New meeting
      </Link>
    </Button>
  );
}

/** No meetings yet: drop (or paste) minutes first, then fill in projects and date. */
function FirstMeeting() {
  const form = useNewMeeting();
  const [isPasting, setIsPasting] = useState(false);

  if (!isPasting && !form.minutesText) {
    return <MinutesDropZone onFile={form.loadFile} onPaste={() => setIsPasting(true)} isReading={form.isReadingFile} />;
  }
  return <NewMeetingForm form={form} />;
}

export function MeetingsList() {
  const meetings = useMeetings();

  if (meetings.isLoading) return <MeetingsListSkeleton />;
  if (meetings.isError) return <p className="text-[14px] text-zinc-500">Meetings could not be loaded.</p>;

  if (!meetings.hasAny) return <FirstMeeting />;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-3">
        <label className="relative min-w-56 flex-1 sm:max-w-xs">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-zinc-400" />
          <input
            value={meetings.search}
            onChange={(e) => meetings.setSearch(e.target.value)}
            placeholder="Search projects or meeting ID"
            aria-label="Search meetings"
            className="h-10 w-full rounded-lg bg-zinc-50 pl-9 pr-3 text-[14px] outline-none placeholder:text-zinc-400 focus:ring-2 focus:ring-violet-500/25 dark:bg-zinc-900"
          />
        </label>
        <div className="flex flex-wrap gap-1">
          {FILTERS.map((option) => (
            <button
              key={option.value}
              type="button"
              onClick={() => meetings.setFilter(option.value)}
              className={cn(
                "rounded-full px-3 py-1.5 text-[13px] font-medium transition-colors",
                meetings.filter === option.value
                  ? "bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900"
                  : "text-zinc-500 hover:bg-zinc-100 hover:text-zinc-900 dark:hover:bg-zinc-800 dark:hover:text-zinc-100",
              )}
            >
              {option.label} <span className="tabular-nums opacity-60">{meetings.countOf(option.value)}</span>
            </button>
          ))}
        </div>
        <div className="ml-auto">
          <NewMeetingButton />
        </div>
      </div>

      {meetings.meetings.length === 0 ? (
        <p className="rounded-xl bg-zinc-50 px-4 py-10 text-center text-[13px] text-zinc-500 dark:bg-zinc-900">
          No meetings match.
        </p>
      ) : (
        <ul className="-mx-3 space-y-0.5">
          {meetings.meetings.map((meeting) => (
            <MeetingRow key={meeting.meeting_id} meeting={meeting} />
          ))}
        </ul>
      )}
    </div>
  );
}
