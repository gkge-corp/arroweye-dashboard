"use client";

import { CircleAlert, FileQuestion, GitCompareArrows, RotateCw, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "../../_components/confirm-dialog";
import type { SyncIssue, SyncIssueKind } from "@/types/chaser";

const KINDS: Record<SyncIssueKind, { label: string; icon: typeof CircleAlert; tone: string }> = {
  conflict: { label: "Edited in both places", icon: GitCompareArrows, tone: "bg-amber-100 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300" },
  missing: { label: "Row removed from the sheet", icon: Trash2, tone: "bg-amber-100 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300" },
  invalid: { label: "Cell Chaser can't use", icon: CircleAlert, tone: "bg-zinc-200 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300" },
  unknown_row: { label: "Row Chaser doesn't know", icon: FileQuestion, tone: "bg-zinc-200 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300" },
  error: { label: "Sync failed", icon: RotateCw, tone: "bg-red-100 text-red-700 dark:bg-red-500/15 dark:text-red-300" },
};

interface SyncIssueRowProps {
  issue: SyncIssue;
  isResolving: boolean;
  onResolve: (keep?: "sheet" | "chaser") => void;
}

function IssueActions({ issue, isResolving, onResolve }: SyncIssueRowProps) {
  if (issue.kind === "conflict") {
    return (
      <>
        <Button variant="outline" size="sm" disabled={isResolving} onClick={() => onResolve("sheet")}>
          Keep sheet
        </Button>
        <Button variant="outline" size="sm" disabled={isResolving} onClick={() => onResolve("chaser")}>
          Keep Chaser
        </Button>
      </>
    );
  }
  if (issue.kind === "missing") {
    return (
      <>
        <Button variant="outline" size="sm" disabled={isResolving} onClick={() => onResolve("chaser")}>
          Put the row back
        </Button>
        <ConfirmDialog
          title={`Remove ${issue.task?.task_id ?? "this task"}?`}
          description={`Chaser deletes "${issue.task?.title ?? "the task"}" and stops following up on it. This can't be undone here.`}
          confirmLabel="Remove the task"
          isDestructive
          onConfirm={() => onResolve("sheet")}
        >
          <Button variant="ghost" size="sm" disabled={isResolving}>
            Remove the task
          </Button>
        </ConfirmDialog>
      </>
    );
  }
  if (issue.kind === "error") {
    return (
      <Button variant="ghost" size="sm" disabled={isResolving} onClick={() => onResolve()}>
        Dismiss
      </Button>
    );
  }
  return <span className="text-[12px] text-zinc-500">Fix it in the sheet, then sync</span>;
}

export function SyncIssueRow(props: SyncIssueRowProps) {
  const { issue } = props;
  const kind = KINDS[issue.kind];
  const Icon = kind.icon;

  return (
    <li className="flex flex-wrap items-start gap-3 rounded-lg bg-zinc-50 px-3 py-2.5 dark:bg-zinc-800/60">
      <span className={`flex size-7 shrink-0 items-center justify-center rounded-md ${kind.tone}`}>
        <Icon className="size-3.5" />
      </span>
      <div className="min-w-0 flex-1 space-y-0.5">
        <p className="text-[12px] text-zinc-500">
          {kind.label}
          {issue.attempts > 1 && <span className="tabular-nums"> · {issue.attempts} tries</span>}
        </p>
        <p className="text-[14px] font-medium">
          {issue.task ? (
            <>
              <span className="tabular-nums text-zinc-500">{issue.task.task_id}</span> {issue.task.title}
            </>
          ) : (
            (issue.sheet_value ?? issue.message)
          )}
        </p>
        {(issue.task || issue.sheet_value) && (
          <p className="text-[13px] text-zinc-600 dark:text-zinc-300">
            {issue.field && (
              <>
                {issue.field}: <span className="font-mono text-[12px]">“{issue.sheet_value}”</span>.{" "}
              </>
            )}
            {issue.message}
          </p>
        )}
      </div>
      <div className="flex w-full items-center gap-2 self-center pl-10 sm:w-auto sm:pl-0">
        <IssueActions {...props} />
      </div>
    </li>
  );
}
