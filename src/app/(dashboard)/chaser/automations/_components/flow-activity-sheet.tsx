"use client";

import { formatDistanceToNow } from "date-fns";
import { CircleCheck, CircleSlash, Clock, OctagonX, RotateCw } from "lucide-react";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import type { FlowActivityState } from "@/hooks/chaser/use-flow-activity";
import { cn } from "@/lib/utils";
import type { FlowRun, RunStep } from "@/types/automations";
import { OptionSelect } from "../../_components/option-select";
import { EmailPreviewDialog } from "./email-preview-dialog";

const RUN_STATUS: Record<FlowRun["status"], { label: string; icon: typeof Clock; tone: string }> = {
  running: { label: "Running", icon: RotateCw, tone: "text-brand-600" },
  waiting: { label: "Waiting", icon: Clock, tone: "text-amber-600" },
  done: { label: "Finished", icon: CircleCheck, tone: "text-emerald-600" },
  cancelled: { label: "Stopped", icon: CircleSlash, tone: "text-zinc-500" },
  failed: { label: "Failed", icon: OctagonX, tone: "text-red-600" },
};

const ago = (iso: string) => formatDistanceToNow(new Date(iso), { addSuffix: true });

// Lets an email step in the test trail open the email it would send.
type EmailPreviewOf = { flowId: string; taskId?: string; templateOf: (nodeId: string) => string | null };

function StepTrail({ steps, preview }: { steps: RunStep[]; preview?: EmailPreviewOf }) {
  return (
    <ol className="space-y-0">
      {steps.map((step, index) => (
        <li key={`${step.node_id}-${index}`} className="relative flex gap-3 pb-4 last:pb-0">
          {index < steps.length - 1 && <span aria-hidden className="absolute bottom-0 left-[5px] top-4 w-px bg-zinc-200 dark:bg-zinc-800" />}
          <span
            className={cn(
              "mt-1.5 size-[11px] shrink-0 rounded-full ring-2 ring-white dark:ring-zinc-950",
              step.outcome === "stopped" ? "bg-zinc-400" : "bg-brand-500",
            )}
          />
          <div className="min-w-0">
            <p className="text-[13px] font-medium">{step.label}</p>
            {step.detail && <p className="text-[12px] text-zinc-500">{step.detail}</p>}
            {preview && step.detail?.startsWith("Would email") && preview.templateOf(step.node_id) && (
              <div className="mt-1.5">
                <EmailPreviewDialog flowId={preview.flowId} template={preview.templateOf(step.node_id)!} taskId={preview.taskId} />
              </div>
            )}
          </div>
        </li>
      ))}
    </ol>
  );
}

function TestPanel({ activity, templateOf }: { activity: FlowActivityState; templateOf: EmailPreviewOf["templateOf"] }) {
  const result = activity.testResult;
  return (
    <div className="space-y-4">
      <p className="rounded-lg bg-brand-50 px-3 py-2 text-[12px] text-brand-800 dark:bg-brand-500/10 dark:text-brand-200">
        Runs the steps on the canvas against one {activity.isForGuests ? "guest" : "task"}. Nothing is sent or saved, and waits are skipped.
      </p>
      {activity.subjects.length > 0 && (
        <label className="block space-y-1">
          <span className="text-[12px] font-medium text-zinc-600 dark:text-zinc-300">Test with</span>
          <OptionSelect
            value={activity.subject ?? ""}
            onChange={activity.testWith}
            options={activity.subjects}
            disabled={activity.isTesting}
            aria-label={activity.isForGuests ? "Guest to test with" : "Task to test with"}
          />
        </label>
      )}
      {activity.isTesting && <p className="text-[13px] text-zinc-500">Testing…</p>}
      {!activity.isTesting && activity.testError && <p className="text-[13px] text-zinc-500">The test couldn&apos;t run. Fix what the message says, then try again.</p>}
      {!activity.isTesting && result && <StepTrail steps={result.steps} preview={{ flowId: activity.flowId, taskId: activity.isForGuests ? undefined : activity.subject, templateOf }} />}
      <Button variant="outline" size="sm" disabled={activity.isTesting} onClick={activity.retest}>
        <RotateCw /> Test again
      </Button>
    </div>
  );
}

function RunSummary({ run }: { run: FlowRun }) {
  const status = RUN_STATUS[run.status];
  const Icon = status.icon;
  const when = run.status === "waiting" && run.resume_at ? `resumes ${ago(run.resume_at)}` : `started ${ago(run.started_at)}`;
  return (
    <div className="min-w-0 flex-1 text-left">
      <p className="truncate text-[13px] font-medium">{run.task ? `${run.task.task_id} · ${run.task.title}` : run.guest ? run.guest.email : "Whole project"}</p>
      <p className={cn("flex items-center gap-1 text-[12px]", status.tone)}>
        <Icon className="size-3" /> {status.label}
        <span className="text-zinc-500">
          · {when} · v{run.version}
        </span>
      </p>
    </div>
  );
}

function RunsPanel({ activity }: { activity: FlowActivityState }) {
  if (activity.isLoadingRuns) return <p className="text-[13px] text-zinc-500">Loading runs…</p>;
  if (activity.isRunsError) return <p className="text-[13px] text-zinc-500">Runs could not be loaded.</p>;
  if (activity.runs.length === 0) {
    return <p className="text-[13px] text-zinc-500">No runs yet. Once it&apos;s published, Chaser checks every 10 minutes for tasks it applies to.</p>;
  }
  return (
    <Accordion type="multiple" className="space-y-2">
      {activity.runs.map((run) => (
        <AccordionItem key={run.id} value={String(run.id)} className="rounded-lg border-none bg-zinc-900/5 px-3 dark:bg-white/5">
          <AccordionTrigger className="items-center py-2.5 hover:no-underline">
            <RunSummary run={run} />
          </AccordionTrigger>
          <AccordionContent className="space-y-3">
            {run.error && <p className="text-[12px] text-red-600">{run.error}</p>}
            <StepTrail steps={run.steps} />
          </AccordionContent>
        </AccordionItem>
      ))}
    </Accordion>
  );
}

export function FlowActivitySheet({ activity, templateOf }: { activity: FlowActivityState; templateOf: EmailPreviewOf["templateOf"] }) {
  const isTest = activity.panel === "test";
  return (
    <Sheet open={activity.panel !== null} onOpenChange={(open) => !open && activity.close()}>
      <SheetContent className="w-full gap-0 overflow-y-auto sm:max-w-md">
        <SheetHeader>
          <SheetTitle className="text-[16px]">{isTest ? "Test this automation" : "Runs"}</SheetTitle>
          <SheetDescription className="text-[13px]">
            {isTest ? `See which steps a ${activity.isForGuests ? "guest" : "task"} would go through.` : "The latest 30 runs of the published versions."}
          </SheetDescription>
        </SheetHeader>
        <div className="px-4 pb-6">{isTest ? <TestPanel activity={activity} templateOf={templateOf} /> : <RunsPanel activity={activity} />}</div>
      </SheetContent>
    </Sheet>
  );
}
