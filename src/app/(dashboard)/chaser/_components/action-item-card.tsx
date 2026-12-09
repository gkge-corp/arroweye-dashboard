"use client";

import { Check, CircleAlert, Clock, LoaderCircle, X } from "lucide-react";
import { useState } from "react";
import { AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { TASK_STATUSES, type ConfirmationField, type ExtractedItem, type MeetingDetail, type TaskFields, type UpdateItemInput } from "@/types/chaser";
import { inputClassName, labelClassName } from "./field-classes";
import { DatePicker } from "./date-picker";
import { OptionSelect } from "./option-select";

const CONFIRM_LABELS: Record<ConfirmationField, string> = {
  project: "Project unclear",
  owner: "Owner not stated",
  due_date: "No due date",
  match: "Unsure if this is an existing task",
  completion: "Completion only implied",
  decision: "Decision unclear",
};

// Text fields a reviewer can edit, in display order.
const TEXT_FIELDS: { key: keyof TaskFields; label: string; type?: string }[] = [
  { key: "title", label: "Task" },
  { key: "owner", label: "Owner" },
  { key: "owner_email", label: "Owner email", type: "email" },
  { key: "due_date", label: "Due date", type: "date" },
  { key: "waiting_on", label: "Waiting on" },
  { key: "next_action", label: "Next action" },
];

// Once approved, the item points at the task it created or updated.
const taskLabel = (item: ExtractedItem) => {
  if (!item.match_task) return item.review_state === "approved" ? "Added to sheet" : "New task";
  return item.review_state === "approved" ? item.match_task.task_id : `Updates ${item.match_task.task_id}`;
};

// Letters and digits only, so "Do X." and "do x" count as the same text.
const plainText = (text: string) => text.toLowerCase().replace(/[^a-z0-9]/g, "");

const formatDue = (date: string | null) =>
  date ? `Due ${new Date(`${date}T00:00:00`).toLocaleDateString(undefined, { day: "numeric", month: "short" })}` : "No due date";

type StepState = "approved" | "rejected" | "flagged" | "pending";

const stepState = (item: ExtractedItem): StepState => {
  if (item.review_state === "approved") return "approved";
  if (item.review_state === "rejected") return "rejected";
  return item.needs_confirmation.length > 0 ? "flagged" : "pending";
};

const MARKERS: Record<StepState, { icon: typeof Check; className: string }> = {
  approved: { icon: Check, className: "bg-brand-600 text-white ring-brand-600" },
  pending: { icon: Clock, className: "bg-white text-brand-600 ring-brand-500 dark:bg-zinc-950" },
  flagged: { icon: CircleAlert, className: "bg-white text-amber-600 ring-amber-400 dark:bg-zinc-950" },
  rejected: { icon: X, className: "bg-white text-zinc-400 ring-zinc-300 dark:bg-zinc-950 dark:ring-zinc-700" },
};

function StepMarker({ state, isLast }: { state: StepState; isLast: boolean }) {
  const { icon: Icon, className } = MARKERS[state];
  return (
    <>
      <span className={cn("absolute left-0 top-3.5 z-10 flex size-7 items-center justify-center rounded-full ring-2", className)}>
        <Icon className="size-3.5" strokeWidth={2.5} />
      </span>
      {!isLast && (
        <span
          aria-hidden
          className={cn("absolute bottom-0 left-[13px] top-12 w-0.5", state === "approved" ? "bg-brand-500" : "bg-zinc-200 dark:bg-zinc-800")}
        />
      )}
    </>
  );
}

interface ActionItemCardProps {
  item: ExtractedItem;
  meeting: MeetingDetail;
  isLast: boolean;
  selected: boolean;
  disabled: boolean;
  isSaving: boolean;
  onToggle: () => void;
  onUpdate: (input: UpdateItemInput) => void;
}

export function ActionItemCard({ item, meeting, isLast, selected, disabled, isSaving, onToggle, onUpdate }: ActionItemCardProps) {
  const [draft, setDraft] = useState<TaskFields>(item.fields);
  const state = stepState(item);
  const isPending = item.review_state === "pending";
  const isDirty = JSON.stringify(draft) !== JSON.stringify(item.fields);
  const canApprove = isPending && item.campaign_id !== null && item.needs_confirmation.length === 0 && !isDirty;
  const tasksInProject = meeting.open_tasks.filter((task) => task.campaign_id === item.campaign_id);
  const setField = (key: keyof TaskFields, value: string) => setDraft((current) => ({ ...current, [key]: value || null }));
  const showQuote = item.source_sentence !== null && plainText(item.source_sentence) !== plainText(item.fields.title);

  return (
    <AccordionItem value={String(item.id)} className="group relative border-none pb-3 pl-11">
      <StepMarker state={state} isLast={isLast} />

      <div className="rounded-xl bg-zinc-900/5 px-4 dark:bg-white/5">
        <div className="flex items-start gap-3">
          <AccordionTrigger className="min-w-0 py-3 hover:no-underline">
            <div className={cn("min-w-0 flex-1 space-y-0.5", state === "rejected" && "opacity-60")}>
              <p className="text-[12px] text-zinc-500">
                {taskLabel(item)} · {item.fields.owner ?? "No owner"} · {formatDue(item.fields.due_date)}
              </p>
              <p className={cn("text-[15px] font-medium text-zinc-900 dark:text-zinc-100", state === "rejected" && "line-through")}>
                {item.fields.title}
              </p>
              {state === "flagged" && (
                <p className="pt-1 text-[12px] font-medium text-amber-700 group-data-[state=open]:hidden dark:text-amber-300">
                  {item.needs_confirmation.length} to confirm before approving
                </p>
              )}
            </div>
          </AccordionTrigger>
          {isPending && (
            <input
              type="checkbox"
              className="mt-4 size-4 shrink-0 accent-brand-600"
              checked={selected}
              disabled={!canApprove || disabled}
              onChange={onToggle}
              aria-label={`Select "${item.fields.title}" for approval`}
              title={canApprove ? "Select for approval" : "Confirm the flags and save changes first"}
            />
          )}
        </div>

        <AccordionContent className="space-y-4 pb-4">
          {showQuote && (
            <blockquote className="border-l-2 border-zinc-200 pl-3 text-[13px] italic text-zinc-500 dark:border-zinc-700">
              “{item.source_sentence}”
            </blockquote>
          )}

          {item.needs_confirmation.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {item.needs_confirmation.map((flag) => (
                <button
                  key={flag}
                  type="button"
                  disabled={disabled}
                  onClick={() => onUpdate({ confirmed: [flag] })}
                  className="rounded-full bg-amber-100 px-2.5 py-1 text-[12px] text-amber-800 hover:bg-amber-200 dark:bg-amber-950 dark:text-amber-200"
                  title="Click when checked and correct as shown"
                >
                  {CONFIRM_LABELS[flag]} · confirm
                </button>
              ))}
            </div>
          )}

          <div className="grid gap-3 sm:grid-cols-2">
            {TEXT_FIELDS.map(({ key, label, type }) => (
              <label key={key} className={cn("space-y-1", key === "title" && "sm:col-span-2")}>
                <span className={labelClassName}>{label}</span>
                {type === "date" ? (
                  <DatePicker
                    value={(draft[key] as string | null) ?? ""}
                    disabled={!isPending || disabled}
                    onChange={(value) => setField(key, value)}
                    placeholder="No due date"
                    clearable
                  />
                ) : (
                  <input
                    type={type ?? "text"}
                    value={(draft[key] as string | null) ?? ""}
                    disabled={!isPending || disabled}
                    onChange={(e) => setField(key, e.target.value)}
                    className={inputClassName}
                  />
                )}
              </label>
            ))}
            <label className="space-y-1">
              <span className={labelClassName}>Priority</span>
              <OptionSelect
                value={String(draft.priority ?? 3)}
                disabled={!isPending || disabled}
                onChange={(value) => setDraft((current) => ({ ...current, priority: Number(value) }))}
                options={["5", "4", "3", "2", "1"].map((value) => ({ value, label: value }))}
              />
            </label>
            <label className="space-y-1">
              <span className={labelClassName}>Status</span>
              <OptionSelect
                value={draft.status ?? ""}
                disabled={!isPending || disabled}
                onChange={(value) => setField("status", value)}
                options={[
                  { value: "", label: item.match_task ? "Keep current" : "Not started" },
                  ...TASK_STATUSES.map((status) => ({ value: status, label: status })),
                ]}
              />
            </label>
            {meeting.projects.length > 1 && (
              <label className="space-y-1">
                <span className={labelClassName}>Project</span>
                <OptionSelect
                  value={item.campaign_id ? String(item.campaign_id) : ""}
                  disabled={!isPending || disabled}
                  onChange={(value) => onUpdate({ campaign_id: Number(value) })}
                  options={meeting.projects.map((project) => ({ value: String(project.id), label: project.title }))}
                  placeholder="Pick a project"
                />
              </label>
            )}
            <label className="space-y-1">
              <span className={labelClassName}>Existing task</span>
              <OptionSelect
                value={item.match_task ? String(item.match_task.id) : ""}
                disabled={!isPending || disabled || item.campaign_id === null}
                onChange={(value) => onUpdate({ match_task_id: value ? Number(value) : null })}
                options={[
                  { value: "", label: "None, create a new task" },
                  ...tasksInProject.map((task) => ({ value: String(task.id), label: `${task.task_id} · ${task.title}` })),
                ]}
              />
            </label>
          </div>

          {isPending && (
            <footer className="flex justify-end gap-2">
              <Button variant="ghost" size="lg" disabled={disabled} onClick={() => onUpdate({ review_state: "rejected" })}>
                Not a task
              </Button>
              <Button variant="outline" size="lg" disabled={!isDirty || disabled} onClick={() => onUpdate({ fields: draft })}>
                {isSaving ? (
                  <>
                    <LoaderCircle className="animate-spin" /> Saving…
                  </>
                ) : (
                  "Save changes"
                )}
              </Button>
            </footer>
          )}
          {item.review_state === "rejected" && (
            <footer className="flex justify-end">
              <Button variant="ghost" size="lg" disabled={disabled} onClick={() => onUpdate({ review_state: "pending" })}>
                Restore
              </Button>
            </footer>
          )}
        </AccordionContent>
      </div>
    </AccordionItem>
  );
}
