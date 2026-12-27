"use client";

import { CircleAlert, FileQuestion, GitCompareArrows, Scale, Trash2, Unlink } from "lucide-react";
import type { CanopyRegisterState } from "@/hooks/canopy/use-canopy-register";
import { cn } from "@/lib/utils";
import type { CanopyIssueSource, CanopyRegisterIssue, CanopyRegisterIssueKind } from "@/types/canopy";
import { ConflictChoice } from "./conflict-choice";
import { MissingChoice } from "./missing-choice";

const NEEDS_DECISION = "bg-amber-100 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300";
const NEEDS_FIX = "bg-zinc-200 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300";

// Failed syncs ("error") are shown on the register card instead.
const KINDS: Record<Exclude<CanopyRegisterIssueKind, "error">, { label: string; icon: typeof CircleAlert; tone: string }> = {
  conflict: { label: "Edited in both places", icon: GitCompareArrows, tone: NEEDS_DECISION },
  missing: { label: "Row removed from the sheet", icon: Trash2, tone: NEEDS_DECISION },
  invalid: { label: "Cell Canopy can't use", icon: CircleAlert, tone: NEEDS_FIX },
  duplicate: { label: "ID used twice", icon: FileQuestion, tone: NEEDS_FIX },
  unmatched: { label: "ID not in the register", icon: Unlink, tone: NEEDS_FIX },
  mismatch: { label: "Sheets disagree", icon: Scale, tone: NEEDS_FIX },
};

const SOURCES: Record<CanopyIssueSource, string> = {
  register: "Property register",
  maintenance: "Maintenance log",
  revenue: "Revenue register",
  expense: "Expense register",
};

type RowIssue = CanopyRegisterIssue & { kind: keyof typeof KINDS };
type IssueActions = Pick<CanopyRegisterState, "resolving" | "isBusy"> & { onResolve: CanopyRegisterState["resolve"] };

function IssueRow({ issue, resolving, isBusy, onResolve }: IssueActions & { issue: RowIssue }) {
  const { label, icon: Icon, tone } = KINDS[issue.kind];
  // For these the label and the choices already say what happened.
  const needsDecision = issue.kind === "conflict" || issue.kind === "missing";
  const choice = {
    pending: resolving?.issueId === issue.id ? resolving.keep : null,
    isBusy,
    onChoose: (keep: Parameters<typeof onResolve>[1]) => onResolve(issue.id, keep),
  };

  return (
    <li className="flex items-start gap-3 rounded-xl bg-zinc-50 p-4 dark:bg-zinc-900">
      <span className={cn("flex size-8 shrink-0 items-center justify-center rounded-lg", tone)}>
        <Icon className="size-4" />
      </span>
      <div className="min-w-0 flex-1 space-y-0.5">
        <p className="text-[12px] text-zinc-500">
          {label} · {SOURCES[issue.source]}
          {issue.sheet_row && <span className="tabular-nums"> · Row {issue.sheet_row}</span>}
        </p>
        <p className="text-[14px] font-medium">
          {issue.tenant ?? issue.column}
          {issue.property && <span className="font-normal text-zinc-500"> · {issue.property}</span>}
        </p>
        {!needsDecision && (
          <p className="text-[13px] text-zinc-600 dark:text-zinc-300">
            {issue.sheet_value && (
              <>
                {issue.tenant && `${issue.column}: `}“{issue.sheet_value}”.{" "}
              </>
            )}
            {issue.message}
          </p>
        )}
        {issue.kind === "conflict" && <ConflictChoice differences={issue.differences} {...choice} />}
        {issue.kind === "missing" && <MissingChoice tenant={issue.tenant} {...choice} />}
      </div>
    </li>
  );
}

function IssueSection({ title, hint, issues, ...actions }: IssueActions & { title: string; hint: string; issues: RowIssue[] }) {
  if (!issues.length) return null;
  return (
    <section className="space-y-3">
      <div>
        <h3 className="text-[14px] font-semibold">
          {title} <span className="font-normal tabular-nums text-zinc-500">{issues.length}</span>
        </h3>
        <p className="text-[13px] text-zinc-500">{hint}</p>
      </div>
      <ul className="space-y-2">
        {issues.map((issue) => (
          <IssueRow key={issue.id} issue={issue} {...actions} />
        ))}
      </ul>
    </section>
  );
}

export function RegisterIssues({ issues, ...actions }: IssueActions & { issues: CanopyRegisterIssue[] }) {
  const ofKind = (...kinds: RowIssue["kind"][]) => issues.filter((issue): issue is RowIssue => kinds.some((kind) => kind === issue.kind));

  return (
    <>
      <IssueSection title="Needs a decision" hint="Nothing is overwritten until you choose." issues={ofKind("conflict", "missing")} {...actions} />
      <IssueSection
        title="Fix in the sheet"
        hint="These rows are left alone until they're corrected. Each clears on the next sync."
        issues={ofKind("invalid", "duplicate")}
        {...actions}
      />
      <IssueSection
        title="Check these"
        hint="These rows are used as they are, but something doesn't add up."
        issues={ofKind("unmatched", "mismatch")}
        {...actions}
      />
    </>
  );
}
