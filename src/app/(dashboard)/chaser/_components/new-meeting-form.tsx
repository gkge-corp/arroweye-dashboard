"use client";

import { Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
import { MINUTES_FILE_TYPES, type NewMeetingState } from "@/hooks/chaser/use-new-meeting";
import { MEETING_TYPES } from "@/types/chaser";
import { cn } from "@/lib/utils";
import { inputClassName, labelClassName } from "./field-classes";
import { DatePicker } from "./date-picker";
import { OptionSelect } from "./option-select";
import { ProjectPicker } from "./project-picker";
import { ProjectChip, SheetConnect } from "./sheet-connect";

const fieldClassName = cn(inputClassName, "border-transparent dark:border-transparent");

const STEPS = [
  { title: "Paste the minutes", body: "Notes, a transcript, or a PDF, .txt or .md file." },
  { title: "Review what Chaser found", body: "Tasks, owners and dates, flagged where it isn't sure." },
  { title: "Approve", body: "Tasks go to the project sheet and the recap is ready to send." },
];

function HowItWorks() {
  return (
    <aside className="h-fit space-y-4 rounded-xl bg-zinc-50 p-4 dark:bg-zinc-900">
      <h2 className="text-[13px] font-medium text-zinc-500">How it works</h2>
      <ol className="space-y-4">
        {STEPS.map((step, index) => (
          <li key={step.title} className="flex gap-3">
            <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-white text-[12px] font-medium tabular-nums text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300">
              {index + 1}
            </span>
            <div>
              <p className="text-[14px] font-medium">{step.title}</p>
              <p className="text-[13px] text-zinc-500">{step.body}</p>
            </div>
          </li>
        ))}
      </ol>
    </aside>
  );
}

export function NewMeetingForm({ form }: { form: NewMeetingState }) {
  const titleOf = (id: number) => form.campaigns.find((campaign) => campaign.id === id)?.title ?? `Project ${id}`;
  const needsSheet = form.campaignIds.filter((id) => form.sheetOf(id)?.connected === false);

  return (
    <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_300px]">
      <section className="overflow-hidden rounded-xl bg-zinc-50 dark:bg-zinc-900">
        <div className="grid gap-3 p-4 sm:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)_minmax(0,1fr)]">
          <div className="space-y-1">
            <span className={labelClassName}>Projects</span>
            <ProjectPicker options={form.campaigns} selectedIds={form.campaignIds} onToggle={form.toggleCampaign} className={fieldClassName} />
          </div>
          <label className="space-y-1">
            <span className={labelClassName}>Meeting date</span>
            <DatePicker value={form.meetingDate} onChange={form.setMeetingDate} className={fieldClassName} />
          </label>
          <label className="space-y-1">
            <span className={labelClassName}>Type</span>
            <OptionSelect
              value={form.meetingType}
              onChange={(value) => form.setMeetingType(value as NewMeetingState["meetingType"])}
              options={MEETING_TYPES.map((type) => ({ value: type, label: type.charAt(0).toUpperCase() + type.slice(1) }))}
              className={fieldClassName}
            />
          </label>
        </div>

        {form.campaignIds.length > 0 && (
          <div className="space-y-3 px-4 pb-4">
            <div className="flex flex-wrap gap-2">
              {form.campaignIds.map((id) => (
                <ProjectChip
                  key={id}
                  title={titleOf(id)}
                  sheet={form.sheetOf(id)}
                  failed={form.sheetFailed(id)}
                  isChecking={form.sheetChecking(id)}
                  onRetry={() => form.retrySheet(id)}
                  onRemove={() => form.toggleCampaign(id)}
                />
              ))}
            </div>
            {needsSheet.map((id) => (
              <SheetConnect
                key={id}
                title={titleOf(id)}
                shareWith={form.sheetOf(id)?.share_with ?? ""}
                isConnecting={form.isConnecting}
                onConnect={(url) => form.connectSheet(id, url)}
              />
            ))}
          </div>
        )}

        <textarea
          rows={16}
          value={form.minutesText}
          onChange={(e) => form.setMinutesText(e.target.value)}
          onDragOver={(e) => e.dataTransfer.types.includes("Files") && e.preventDefault()}
          onDrop={(e) => {
            const file = e.dataTransfer.files[0];
            if (!file) return;
            e.preventDefault();
            form.loadFile(file);
          }}
          placeholder={form.isReadingFile ? "Reading the PDF…" : "Paste the minutes, notes or transcript here, or drop a PDF, .txt or .md file…"}
          aria-label="Minutes"
          className="mx-4 block min-h-80 w-[calc(100%-2rem)] resize-y rounded-lg bg-white p-4 text-[14px] leading-relaxed text-zinc-950 outline-none placeholder:text-zinc-400 focus:ring-2 focus:ring-violet-500/25 dark:bg-zinc-800 dark:text-zinc-100"
        />

        <footer className="flex flex-wrap items-center justify-between gap-3 px-4 py-3">
          <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-md px-2 py-1 text-[13px] text-zinc-600 hover:bg-zinc-200/60 dark:text-zinc-300 dark:hover:bg-zinc-800">
            <Upload className="size-3.5" />
            {form.isReadingFile ? "Reading PDF…" : "Upload a file"}
            <input
              type="file"
              accept={MINUTES_FILE_TYPES}
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) form.loadFile(file);
                e.target.value = "";
              }}
            />
          </label>
          <div className="flex items-center gap-3">
            {form.nextStep && <span className="text-[12px] text-zinc-500">{form.nextStep}</span>}
            <Button size="lg" className="h-10 px-4" disabled={!form.canSubmit} onClick={form.submit}>
              {form.isSubmitting ? "Reading minutes…" : "Create meeting"}
            </Button>
          </div>
        </footer>
      </section>

      <HowItWorks />
    </div>
  );
}
