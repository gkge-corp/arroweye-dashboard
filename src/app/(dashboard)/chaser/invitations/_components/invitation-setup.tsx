"use client";

import { CheckCircle2, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { InvitationComposer } from "@/hooks/chaser/use-invitation-composer";
import { todayInMailerZone } from "@/lib/mailer/schedule-dates";
import { cardClassName, inputClassName, labelClassName } from "../../_components/field-classes";
import { DatePicker } from "../../_components/date-picker";
import { OptionSelect } from "../../_components/option-select";

function SheetResult({ composer }: { composer: InvitationComposer }) {
  const { sheet, status } = composer;
  if (!sheet) {
    return (
      <p className="text-[12px] text-zinc-500">
        Needs an email column plus &quot;Invite sent?&quot; and &quot;Confirmed&quot; checkbox columns. Share it as an editor with{" "}
        <span className="font-medium text-zinc-700 dark:text-zinc-300">{composer.shareWith || "the Chaser address"}</span>.
      </p>
    );
  }
  return (
    <p className="flex items-center gap-1.5 text-[12px] text-emerald-700 dark:text-emerald-400">
      <CheckCircle2 className="size-3.5" />
      {sheet.guest_count} guests found
      {/* Once scheduled, the guest list below has the live count. */}
      {status === "draft" && sheet.already_invited > 0 && `, ${sheet.already_invited} already invited`}.
    </p>
  );
}

/** Who gets it and when: the project, the guest sheet and the first send date. */
export function InvitationSetup({ composer, disabled }: { composer: InvitationComposer; disabled: boolean }) {
  const isDraft = composer.status === "draft";

  return (
    <div className={`${cardClassName} grid gap-4 md:grid-cols-[minmax(0,14rem)_minmax(0,1fr)_minmax(0,12rem)] lg:grid-cols-[minmax(0,14rem)_minmax(0,1fr)_20rem]`}>
      <div className="space-y-1.5">
        <label className={labelClassName}>Project</label>
        <OptionSelect
          aria-label="Project"
          value={composer.projectId ? String(composer.projectId) : ""}
          onChange={(value) => composer.setProjectId(Number(value) || null)}
          options={composer.projects.map((project) => ({ value: String(project.id), label: project.title }))}
          placeholder="Choose a project"
          disabled={disabled || !isDraft}
        />
      </div>
      <div className="space-y-1.5">
        <label htmlFor="guest-sheet" className={labelClassName}>
          Guest sheet
        </label>
        <div className="flex gap-2">
          <input
            id="guest-sheet"
            type="url"
            value={composer.sheetUrl}
            onChange={(event) => composer.setSheetUrl(event.target.value)}
            placeholder="Paste the Google Sheet link"
            disabled={disabled}
            className={inputClassName}
          />
          <Button
            type="button"
            variant="outline"
            className="h-10"
            disabled={disabled || !composer.sheetUrl.trim() || composer.isCheckingSheet}
            onClick={composer.checkSheet}
          >
            {composer.isCheckingSheet && <Loader2 className="size-4 animate-spin" />}
            Check
          </Button>
        </div>
        <SheetResult composer={composer} />
      </div>
      {/* Lines up with the Automations card below. */}
      <div className="space-y-1.5 lg:pl-8">
        <label className={labelClassName}>Start sending on</label>
        <DatePicker
          value={composer.sendOn}
          min={todayInMailerZone()}
          onChange={(value) => composer.setSendOn(value || todayInMailerZone())}
          disabled={disabled || !isDraft}
        />
        <p className="text-[12px] text-zinc-500">New rows keep getting invited until the RSVP date.</p>
      </div>
    </div>
  );
}
