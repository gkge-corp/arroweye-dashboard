"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import type { MeetingDetail, UpdateRecapInput } from "@/types/chaser";
import { ConfirmDialog } from "./confirm-dialog";
import { inputClassName, labelClassName, textareaClassName } from "./field-classes";

interface RecapEditorProps {
  recap: MeetingDetail["recap"];
  isBusy: boolean;
  onSave: (input: UpdateRecapInput) => void;
  onApprove: () => void;
  onSend: () => void;
}

// The same clean-up the API does when saving, so a saved recap doesn't still look edited.
const toRecipients = (value: string) => [...new Set(value.toLowerCase().split(/[\s,;]+/).filter(Boolean))];

const isSameText = (edited: string, saved: string | null) => edited.trim() === (saved ?? "").trim();

export function RecapEditor({ recap, isBusy, onSave, onApprove, onSend }: RecapEditorProps) {
  const [subject, setSubject] = useState(recap.subject ?? "");
  const [body, setBody] = useState(recap.body ?? "");
  const [recipients, setRecipients] = useState(recap.recipients.join(", "));
  const isSent = recap.status === "sent";
  const isLocked = isSent || isBusy;
  const isDirty =
    !isSameText(subject, recap.subject) || !isSameText(body, recap.body) || toRecipients(recipients).join() !== recap.recipients.join();

  if (recap.status === "none") return null;

  return (
    <div className="space-y-3">
      <p className="text-[13px] text-zinc-500">
        This is the email the client gets. Check wording, owners, dates and recipients. Editing after approval needs
        approval again.
      </p>
      <label className="block space-y-1">
        <span className={labelClassName}>Recipients</span>
        <input
          value={recipients}
          disabled={isLocked}
          onChange={(e) => setRecipients(e.target.value)}
          placeholder="client@example.com, manager@example.com"
          className={inputClassName}
        />
      </label>
      <label className="block space-y-1">
        <span className={labelClassName}>Subject</span>
        <input value={subject} disabled={isLocked} onChange={(e) => setSubject(e.target.value)} className={inputClassName} />
      </label>
      <label className="block space-y-1">
        <span className={labelClassName}>Message</span>
        <textarea rows={12} value={body} disabled={isLocked} onChange={(e) => setBody(e.target.value)} className={textareaClassName} />
      </label>
      {isSent ? (
        <div className="space-y-2">
          <p className="text-[13px] text-zinc-600 dark:text-zinc-300">Sent {recap.sent_at && new Date(recap.sent_at).toLocaleString()}</p>
          {recap.failed_recipients.length > 0 && (
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-amber-50 px-3 py-2 text-[13px] text-amber-800 dark:bg-amber-950 dark:text-amber-200">
              <span className="min-w-0 break-words">Not delivered to {recap.failed_recipients.join(", ")}.</span>
              <Button variant="outline" size="sm" disabled={isBusy} onClick={onSend}>
                Send to them again
              </Button>
            </div>
          )}
        </div>
      ) : (
        <div className="flex justify-end gap-2">
          <Button
            variant="outline"
            size="lg"
            disabled={!isDirty || isBusy}
            onClick={() => onSave({ subject, body, recipients: toRecipients(recipients) })}
          >
            Save draft
          </Button>
          {recap.status === "draft" && (
            <Button size="lg" disabled={isDirty || isBusy || recap.recipients.length === 0} onClick={onApprove}>
              Approve recap
            </Button>
          )}
          {recap.status === "approved" && (
            <ConfirmDialog
              title="Send the recap?"
              description={`It's emailed to ${recap.recipients.join(", ")}. It can't be edited or taken back after that.`}
              confirmLabel="Send recap"
              onConfirm={onSend}
            >
              <Button size="lg" disabled={isDirty || isBusy}>
                Send to {recap.recipients.length} recipient(s)
              </Button>
            </ConfirmDialog>
          )}
        </div>
      )}
    </div>
  );
}
