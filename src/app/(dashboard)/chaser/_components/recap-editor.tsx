"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import type { MeetingDetail, UpdateRecapInput } from "@/types/chaser";
import { inputClassName, labelClassName, textareaClassName } from "./field-classes";

interface RecapEditorProps {
  recap: MeetingDetail["recap"];
  isBusy: boolean;
  onSave: (input: UpdateRecapInput) => void;
  onApprove: () => void;
  onSend: () => void;
}

const toRecipients = (value: string) =>
  value
    .split(/[\s,;]+/)
    .map((email) => email.trim())
    .filter(Boolean);

export function RecapEditor({ recap, isBusy, onSave, onApprove, onSend }: RecapEditorProps) {
  const [subject, setSubject] = useState(recap.subject ?? "");
  const [body, setBody] = useState(recap.body ?? "");
  const [recipients, setRecipients] = useState(recap.recipients.join(", "));
  const isSent = recap.status === "sent";
  const isDirty =
    subject !== (recap.subject ?? "") || body !== (recap.body ?? "") || recipients !== recap.recipients.join(", ");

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
          disabled={isSent}
          onChange={(e) => setRecipients(e.target.value)}
          placeholder="client@example.com, manager@example.com"
          className={inputClassName}
        />
      </label>
      <label className="block space-y-1">
        <span className={labelClassName}>Subject</span>
        <input value={subject} disabled={isSent} onChange={(e) => setSubject(e.target.value)} className={inputClassName} />
      </label>
      <label className="block space-y-1">
        <span className={labelClassName}>Message</span>
        <textarea rows={12} value={body} disabled={isSent} onChange={(e) => setBody(e.target.value)} className={textareaClassName} />
      </label>
      {isSent ? (
        <p className="text-[13px] text-zinc-600 dark:text-zinc-300">Sent {recap.sent_at && new Date(recap.sent_at).toLocaleString()}</p>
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
            <Button size="lg" disabled={isDirty || isBusy} onClick={onSend}>
              Send to {recap.recipients.length} recipient(s)
            </Button>
          )}
        </div>
      )}
    </div>
  );
}
