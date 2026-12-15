"use client";

import { format, parseISO } from "date-fns";
import { CalendarClock, CircleCheck, CloudOff, Link2Off, LoaderCircle, MailCheck, OctagonAlert, TimerOff, type LucideIcon } from "lucide-react";
import { DatePicker } from "@/app/(dashboard)/chaser/_components/date-picker";
import { labelClassName, textareaClassName } from "@/app/(dashboard)/chaser/_components/field-classes";
import { Button } from "@/components/ui/button";
import { useFollowUpReply, type FollowUpReplyState, type ReplyLoadProblem } from "@/hooks/chaser/use-follow-up-reply";
import { todayInMailerZone } from "@/lib/mailer/schedule-dates";
import { cn } from "@/lib/utils";
import type { ReplyAnswer, ReplySummary } from "@/types/chaser";
import { AnswerOption } from "./answer-option";
import { ReplySkeleton } from "./reply-skeleton";
import { ReplyStatus } from "./reply-status";

const OPTIONS: { value: ReplyAnswer; label: string; hint: string; icon: LucideIcon }[] = [
  { value: "done", label: "It's done", hint: "Marks the task done and stops reminders.", icon: CircleCheck },
  { value: "new_date", label: "New date", hint: "Tell us when it will be done. We'll check in then.", icon: CalendarClock },
  { value: "blocked", label: "I'm blocked", hint: "Your project lead is told straight away.", icon: OctagonAlert },
];

const NOTE_LABELS: Partial<Record<ReplyAnswer, string>> = {
  new_date: "Anything to add? (optional)",
  blocked: "What's blocking it? (optional)",
};

const LOAD_PROBLEMS: Record<ReplyLoadProblem, { icon: LucideIcon; title: string; description: string }> = {
  invalid: {
    icon: Link2Off,
    title: "This link isn't valid",
    description: "Open it again from the email, or let your project lead know where the task stands.",
  },
  expired: {
    icon: TimerOff,
    title: "This link has expired",
    description: "Links work for 30 days. Let your project lead know where the task stands.",
  },
  failed: {
    icon: CloudOff,
    title: "We couldn't load this task",
    description: "Check your connection, then try again in a moment.",
  },
};

function TaskHeading({ summary, isCentered }: { summary: ReplySummary; isCentered: boolean }) {
  return (
    <div className={cn("space-y-1.5", isCentered && "text-center")}>
      <p className="text-[13px] font-medium text-brand-600 dark:text-brand-300">{summary.project}</p>
      <h1 className="text-[20px] font-semibold leading-snug tracking-tight text-balance">{summary.title}</h1>
      <p className="text-[13px] text-zinc-500 dark:text-zinc-400">
        {summary.task_id}
        {summary.due_date && ` · due ${format(parseISO(summary.due_date), "d MMM yyyy")}`}
      </p>
    </div>
  );
}

function AnswerFields({ reply }: { reply: FollowUpReplyState }) {
  return (
    <>
      {reply.answer === "new_date" && (
        <div className="space-y-1">
          <span className={labelClassName}>When will it be done?</span>
          <DatePicker value={reply.date} onChange={reply.setDate} min={todayInMailerZone()} placeholder="Pick the date" />
        </div>
      )}
      <label className="block space-y-1">
        <span className={labelClassName}>{NOTE_LABELS[reply.answer]}</span>
        <textarea
          rows={3}
          maxLength={500}
          value={reply.note}
          onChange={(event) => reply.setNote(event.target.value)}
          className={`block ${textareaClassName}`}
        />
      </label>
    </>
  );
}

function AnswerForm({ reply }: { reply: FollowUpReplyState }) {
  return (
    <form
      className="space-y-2"
      onSubmit={(event) => {
        event.preventDefault();
        reply.submit();
      }}
    >
      <div role="radiogroup" aria-label="Your answer" className="space-y-2">
        {OPTIONS.map((option) => (
          <AnswerOption
            key={option.value}
            {...option}
            isSelected={reply.answer === option.value}
            onSelect={() => reply.setAnswer(option.value)}
          >
            {NOTE_LABELS[option.value] && <AnswerFields reply={reply} />}
          </AnswerOption>
        ))}
      </div>
      <textarea
        rows={1}
        maxLength={500}
        value={reply.ownAnswer}
        onChange={(event) => {
          reply.setOwnAnswer(event.target.value);
          reply.setAnswer("other");
        }}
        onClick={() => reply.setAnswer("other")}
        autoFocus={reply.answer === "other"}
        placeholder="Something else"
        aria-label="Something else"
        className={cn(
          "block field-sizing-content min-h-12 w-full resize-none rounded-xl border bg-transparent px-4 py-3 text-[15px] leading-relaxed outline-none transition-[border-color,box-shadow] placeholder:text-zinc-500 dark:placeholder:text-zinc-400",
          reply.answer === "other"
            ? "border-brand-500 ring-1 ring-brand-500"
            : "border-zinc-200 hover:border-zinc-300 dark:border-zinc-700 dark:hover:border-zinc-600",
        )}
      />

      {reply.submitError && (
        <p
          role="alert"
          className="mt-3 flex items-start gap-2 rounded-lg bg-red-50 px-3 py-2.5 text-[13px] leading-snug text-red-700 dark:bg-red-500/10 dark:text-red-300"
        >
          <OctagonAlert className="mt-px size-4 shrink-0" /> {reply.submitError}
        </p>
      )}
      <Button
        type="submit"
        size="lg"
        className="mt-3 h-11 w-full rounded-lg bg-brand-600 text-[14px] text-white hover:bg-brand-700"
        disabled={!reply.canSubmit || reply.isSubmitting}
      >
        {reply.isSubmitting && <LoaderCircle className="animate-spin" />}
        {reply.isSubmitting ? "Sending…" : "Send update"}
      </Button>
    </form>
  );
}

export function ReplyForm({ token, initialAnswer }: { token: string; initialAnswer: string | undefined }) {
  const reply = useFollowUpReply(token, initialAnswer);
  const summary = reply.summary;

  if (reply.isLoading) return <ReplySkeleton />;
  if (!summary) {
    const problem = reply.loadProblem ?? "failed";
    return (
      <ReplyStatus {...LOAD_PROBLEMS[problem]}>
        {problem === "failed" && (
          <Button variant="outline" size="lg" className="h-10 rounded-lg px-4 text-[14px]" onClick={reply.retry}>
            Try again
          </Button>
        )}
      </ReplyStatus>
    );
  }

  const isFinished = Boolean(reply.submittedMessage) || summary.answered || summary.closed;

  return (
    <div className="space-y-6">
      <TaskHeading summary={summary} isCentered={isFinished} />
      {reply.submittedMessage ? (
        <ReplyStatus tone="success" icon={CircleCheck} title="Update sent" description={reply.submittedMessage} />
      ) : summary.answered ? (
        <ReplyStatus
          tone="success"
          icon={MailCheck}
          title="Already answered"
          description="Each email can be answered once, and your project lead has this one."
        />
      ) : summary.closed ? (
        <ReplyStatus tone="success" icon={CircleCheck} title="This task is closed" description="There's nothing more to do here." />
      ) : (
        <AnswerForm reply={reply} />
      )}
    </div>
  );
}
