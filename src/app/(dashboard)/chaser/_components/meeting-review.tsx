"use client";

import { ChevronLeft } from "lucide-react";
import Link from "next/link";
import { Accordion } from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import { useChaserMeeting } from "@/hooks/chaser/use-chaser-meeting";
import { ActionItemCard } from "./action-item-card";
import { MeetingReviewSkeleton } from "./chaser-skeletons";
import { ConfirmDialog } from "./confirm-dialog";
import { cardClassName, sectionTitleClassName } from "./field-classes";
import { MeetingNotes } from "./meeting-notes";

export function MeetingReview({ meetingId }: { meetingId: string }) {
  const state = useChaserMeeting(meetingId);
  const { meeting } = state;

  if (state.isLoading) return <MeetingReviewSkeleton />;
  if (state.isError || !meeting) return <p className="text-[14px] text-zinc-500">This meeting could not be found.</p>;

  const actions = meeting.items.filter((item) => item.kind === "action");
  const canManage = meeting.projects.every((project) => project.can_manage);
  const hasApproved = actions.some((item) => item.review_state === "approved");
  const firstToReview = actions.find((item) => item.review_state === "pending");

  return (
    <div className="space-y-4">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <Link href="/chaser" className="mb-1 inline-flex items-center gap-1 text-[13px] text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100">
            <ChevronLeft className="size-4" /> Meetings
          </Link>
          <p className="text-[12px] uppercase tracking-wide text-zinc-500">
            {meeting.meeting_type} · {meeting.meeting_date} · {meeting.status}
          </p>
          <h1 className="text-[22px] font-semibold">{meeting.meeting_id}</h1>
          <p className="text-[14px] text-zinc-600 dark:text-zinc-300">
            {meeting.projects.map((project) => project.title).join(", ")}
          </p>
        </div>
        <div className="flex gap-2">
          {meeting.minutes_url && (
            <Button asChild variant="outline" size="lg">
              <a href={meeting.minutes_url} target="_blank" rel="noopener noreferrer">
                Original minutes
              </a>
            </Button>
          )}
          {canManage && !hasApproved && meeting.status === "draft" && (
            <Button variant="outline" size="lg" disabled={state.isExtracting} onClick={state.extract}>
              {state.isExtracting ? "Reading…" : "Read minutes"}
            </Button>
          )}
          {canManage && !hasApproved && meeting.status !== "draft" && (
            <ConfirmDialog
              title="Read the minutes again?"
              description={`Chaser starts the action list over, so edits, confirmations and rejected tasks are lost.${meeting.recap.status === "sent" ? "" : " The recap draft is replaced too."}`}
              confirmLabel="Read again"
              onConfirm={state.extract}
            >
              <Button variant="outline" size="lg" disabled={state.isExtracting}>
                {state.isExtracting ? "Reading…" : "Read again"}
              </Button>
            </ConfirmDialog>
          )}
          <Button asChild variant="ghost" size="lg">
            <Link href="/chaser/meetings/new">New meeting</Link>
          </Button>
          {canManage && (
            <ConfirmDialog
              title={`Delete ${meeting.meeting_id}?`}
              description={`The minutes, action list and recap are deleted.${hasApproved ? " Tasks approved from this meeting are removed from Chaser and the project sheet, and their follow-ups stop." : ""}`}
              confirmLabel="Delete meeting"
              isDestructive
              onConfirm={state.remove}
            >
              <Button variant="ghost" size="lg" className="text-red-600 hover:text-red-700" disabled={state.isRemoving}>
                {state.isRemoving ? "Deleting…" : "Delete"}
              </Button>
            </ConfirmDialog>
          )}
        </div>
      </header>

      {meeting.status === "draft" ? (
        <p className={`${cardClassName} text-[14px] text-zinc-600`}>
          The minutes have not been read yet. Use “Read minutes” to create the action list and recap draft.
        </p>
      ) : (
        <>
          <section className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className={sectionTitleClassName}>Action plan ({actions.length})</h2>
              {canManage && (
                <Button size="lg" disabled={state.selectedIds.length === 0 || state.isApproving} onClick={state.approve}>
                  {state.isApproving
                    ? "Writing to sheet…"
                    : state.selectedIds.length
                      ? `Approve ${state.selectedIds.length} and write to sheet`
                      : "Select tasks to approve"}
                </Button>
              )}
            </div>
            {actions.length === 0 && <p className="text-[14px] text-zinc-500">No agreed actions were found in these minutes.</p>}
            {canManage && state.readyCount > 0 && (
              <label className="flex w-fit cursor-pointer items-center gap-2 text-[13px] text-zinc-600 dark:text-zinc-300">
                <input type="checkbox" className="size-4 accent-brand-600" checked={state.allReadySelected} onChange={state.toggleAllReady} />
                Select all ready ({state.readyCount})
              </label>
            )}
            <Accordion
              type="multiple"
              defaultValue={firstToReview ? [String(firstToReview.id)] : []}
            >
              {actions.map((item, index) => (
                <ActionItemCard
                  key={item.id}
                  item={item}
                  draft={state.drafts[item.id]}
                  meeting={meeting}
                  isLast={index === actions.length - 1}
                  canApprove={state.readyIds.includes(item.id)}
                  selected={state.selectedIds.includes(item.id)}
                  disabled={!canManage || state.isUpdatingItem || state.isApproving || state.isExtracting}
                  isSaving={state.savingItemId === item.id}
                  onToggle={() => state.toggleSelected(item.id)}
                  onEdit={(fields) => state.editItem(item, fields)}
                  onUpdate={(input) => state.updateItem(item.id, input)}
                />
              ))}
            </Accordion>
          </section>

          <MeetingNotes
            meeting={meeting}
            canManage={canManage}
            isRecapBusy={state.isRecapBusy}
            onSaveRecap={state.updateRecap}
            onApproveRecap={state.approveRecap}
            onSendRecap={state.sendRecap}
          />
        </>
      )}
    </div>
  );
}
