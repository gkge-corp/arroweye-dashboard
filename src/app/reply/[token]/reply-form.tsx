"use client";

import { format, parseISO } from "date-fns";
import { CircleCheck, LoaderCircle } from "lucide-react";
import { DatePicker } from "@/app/(dashboard)/chaser/_components/date-picker";
import { labelClassName, textareaClassName } from "@/app/(dashboard)/chaser/_components/field-classes";
import { Button } from "@/components/ui/button";
import { useFollowUpReply, type FollowUpReplyState } from "@/hooks/chaser/use-follow-up-reply";
import { cn } from "@/lib/utils";
import type { ReplyAnswer, ReplySummary } from "@/types/chaser";

const OPTIONS: { value: ReplyAnswer; label: string; hint: string }[] = [
  { value: "done", label: "It's done", hint: "Marks the task done and stops reminders." },
  { value: "new_date", label: "New date", hint: "Tell us when it will be done. We'll check in then." },
  { value: "blocked", label: "I'm blocked", hint: "Your project lead is told straight away." },
];

const NOTE_LABELS: Partial<Record<ReplyAnswer, string>> = {
  new_date: "Anything to add? (optional)",
  blocked: "What's blocking it? (optional)",
};

function Notice({ children }: { children: React.ReactNode }) {
  return <p className="text-center text-[14px] text-zinc-500">{children}</p>;
}

function TaskHeading({ summary }: { summary: ReplySummary }) {
  return (
    <div className="space-y-1 text-center">
      <p className="text-[11px] font-semibold uppercase tracking-[2px] text-brand-700">{summary.project}</p>
      <h1 className="text-[20px] font-semibold leading-snug tracking-tight">{summary.title}</h1>
      <p className="text-[13px] text-zinc-500">
        {summary.task_id}
        {summary.due_date && ` · due ${format(parseISO(summary.due_date), "d MMM yyyy")}`}
      </p>
    </div>
  );
}

function AnswerForm({ reply }: { reply: FollowUpReplyState }) {
  const noteLabel = NOTE_LABELS[reply.answer];
  return (
    <form
      className="space-y-4"
      onSubmit={(event) => {
        event.preventDefault();
        reply.submit();
      }}
    >
      <div role="radiogroup" aria-label="Your answer" className="space-y-2">
        {OPTIONS.map((option) => (
          <button
            key={option.value}
            type="button"
            role="radio"
            aria-checked={reply.answer === option.value}
            onClick={() => reply.setAnswer(option.value)}
            className={cn(
              "w-full rounded-xl border px-4 py-3 text-left transition-colors",
              reply.answer === option.value ? "border-brand-500 bg-brand-50" : "border-zinc-200 hover:border-zinc-300",
            )}
          >
            <span className="block text-[14px] font-medium">{option.label}</span>
            <span className="block text-[12px] text-zinc-500">{option.hint}</span>
          </button>
        ))}
      </div>

      {reply.answer === "new_date" && (
        <label className="block space-y-1">
          <span className={labelClassName}>New date</span>
          <DatePicker value={reply.date} onChange={reply.setDate} placeholder="Pick the date" />
        </label>
      )}
      {noteLabel && (
        <label className="block space-y-1">
          <span className={labelClassName}>{noteLabel}</span>
          <textarea rows={3} maxLength={500} value={reply.note} onChange={(event) => reply.setNote(event.target.value)} className={textareaClassName} />
        </label>
      )}

      {reply.submitError && <p className="text-[13px] text-red-600">{reply.submitError}</p>}
      <Button type="submit" size="lg" className="h-11 w-full bg-brand-600 hover:bg-brand-700" disabled={!reply.canSubmit || reply.isSubmitting}>
        {reply.isSubmitting && <LoaderCircle className="animate-spin" />}
        {reply.isSubmitting ? "Sending…" : "Send update"}
      </Button>
    </form>
  );
}

export function ReplyForm({ token, initialAnswer }: { token: string; initialAnswer: string | undefined }) {
  const reply = useFollowUpReply(token, initialAnswer);
  const summary = reply.summary;

  if (reply.isLoading) return <Notice>Loading…</Notice>;
  if (reply.loadError || !summary) return <Notice>{reply.loadError ?? "This link is not valid."}</Notice>;

  return (
    <div className="space-y-6">
      <TaskHeading summary={summary} />
      {reply.submitted ? (
        <p className="flex items-center justify-center gap-2 text-[14px] font-medium text-brand-700">
          <CircleCheck className="size-4" /> Thanks, the tracker is updated.
        </p>
      ) : summary.answered ? (
        <Notice>This email has already been answered. Thanks!</Notice>
      ) : summary.closed ? (
        <Notice>This task is already closed. Nothing more to do.</Notice>
      ) : summary.expired ? (
        <Notice>This link has expired. Reply to your project lead instead.</Notice>
      ) : (
        <AnswerForm reply={reply} />
      )}
    </div>
  );
}
