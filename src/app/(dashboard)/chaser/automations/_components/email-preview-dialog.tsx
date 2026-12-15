"use client";

import { Mail } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { useEmailPreview } from "@/hooks/chaser/use-email-preview";
import { labelClassName } from "../../_components/field-classes";
import { OptionSelect } from "../../_components/option-select";

// Links open in a new tab, which the sandbox blocks, so neither a click nor the Enter key follows them.
const DEAD_LINKS = '<base target="_blank"><style>a{pointer-events:none}</style>';

interface EmailPreviewDialogProps {
  flowId: string;
  template: string;
  taskId?: string;
  size?: "sm" | "lg";
}

/** A button that opens the owner email this step would send, rendered for a real task. Nothing is sent. */
export function EmailPreviewDialog({ flowId, template, taskId, size = "sm" }: EmailPreviewDialogProps) {
  const email = useEmailPreview(flowId, template, taskId);
  const preview = email.preview;

  return (
    <Dialog open={email.open} onOpenChange={email.setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" size={size}>
          <Mail /> Preview email
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle className="text-[16px]">Email preview</DialogTitle>
          <DialogDescription className="text-[13px]">
            What the owner gets for this task. Nothing is sent, and the buttons in the preview don&apos;t work.
          </DialogDescription>
        </DialogHeader>

        {preview && preview.tasks.length > 1 && (
          <label className="block min-w-0 space-y-1">
            <span className={labelClassName}>Task</span>
            <OptionSelect
              value={email.taskId ?? ""}
              onChange={email.setTaskId}
              options={preview.tasks.map((task) => ({ value: task.task_id, label: `${task.task_id} · ${task.title}` }))}
              aria-label="Task to preview with"
            />
          </label>
        )}

        {email.isLoading && <p className="text-[13px] text-zinc-500">Loading preview…</p>}
        {email.isError && <p className="text-[13px] text-zinc-500">The preview couldn&apos;t load. Try again in a moment.</p>}

        {preview && (
          <div className="min-w-0 space-y-3">
            <dl className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-1 text-[13px]">
              <dt className="text-zinc-500">To</dt>
              <dd className="min-w-0 truncate">{preview.to ?? "No owner email on this task"}</dd>
              <dt className="text-zinc-500">Subject</dt>
              <dd className="min-w-0 font-medium">{preview.subject}</dd>
            </dl>
            <iframe
              title="Email preview"
              srcDoc={preview.html + DEAD_LINKS}
              sandbox=""
              className="h-[28rem] w-full rounded-lg border border-zinc-200 bg-white dark:border-zinc-800"
            />
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
