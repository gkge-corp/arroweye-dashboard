"use client";

import { Workflow } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { useAutomations } from "@/hooks/chaser/use-automations";
import { CONNECT_SHEET_PATH } from "@/hooks/chaser/use-connect-sheet";
import { AutomationsListSkeleton } from "../../_components/chaser-skeletons";
import { AutomationCard } from "./automation-card";
import { DeleteAutomationDialog, DuplicateAutomationDialog, PauseAutomationDialog } from "./automation-dialogs";
import { NewAutomationDialog } from "./new-automation-dialog";

export function AutomationsList() {
  const automations = useAutomations();

  if (automations.isLoading) return <AutomationsListSkeleton />;
  if (automations.isError) return <p className="text-[14px] text-zinc-500">Automations could not be loaded.</p>;

  const canCreate = automations.projects.length > 0 || automations.invitations.length > 0;
  const newButton = canCreate ? (
    <NewAutomationDialog
      projects={automations.projects}
      invitations={automations.invitations}
      templates={automations.templates}
      isLoadingTemplates={automations.isLoadingTemplates}
      isTemplatesError={automations.isTemplatesError}
      isCreating={automations.isCreating}
      onCreate={automations.create}
    />
  ) : (
    <Button asChild variant="outline" size="lg" className="h-10 px-4">
      <Link href={CONNECT_SHEET_PATH}>Connect a project sheet</Link>
    </Button>
  );

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="text-[16px] font-semibold">Automations</h2>
          <p className="text-[13px] text-zinc-500">
            Rules Chaser follows on a project&apos;s sheet after tasks are approved: when to remind owners, when to escalate,
            who hears about what.
          </p>
        </div>
        {automations.flows.length > 0 && newButton}
      </div>

      {automations.flows.length === 0 ? (
        <div className="flex flex-col items-center gap-3 rounded-xl border border-dashed border-zinc-300 px-6 py-14 text-center dark:border-zinc-700">
          <span className="flex size-11 items-center justify-center rounded-xl bg-zinc-100 text-zinc-500 dark:bg-zinc-800">
            <Workflow className="size-5" />
          </span>
          <div>
            <p className="text-[15px] font-medium">No automations yet</p>
            <p className="mt-1 max-w-sm text-[13px] text-zinc-500">
              {canCreate
                ? "Start with a reminder before tasks are due, then add steps for escalations and follow-ups."
                : "Automations run against a project sheet. Connect one to a project you manage to get started."}
            </p>
          </div>
          {newButton}
        </div>
      ) : (
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {automations.flows.map((flow) => (
            <AutomationCard
              key={flow.id}
              flow={flow}
              onTogglePause={() => automations.togglePause(flow)}
              onDuplicate={() => automations.askDuplicate(flow)}
              onDelete={() => automations.askDelete(flow)}
            />
          ))}
        </ul>
      )}

      <DuplicateAutomationDialog
        flow={automations.pendingDuplicate}
        projects={automations.projects}
        isDuplicating={automations.isDuplicating}
        onConfirm={automations.confirmDuplicate}
        onCancel={automations.cancelDuplicate}
      />
      <PauseAutomationDialog
        name={automations.pendingPause?.name ?? ""}
        isOpen={Boolean(automations.pendingPause)}
        isPausing={automations.isTogglingPause}
        onConfirm={automations.confirmPause}
        onCancel={automations.cancelPause}
      />
      <DeleteAutomationDialog
        flow={automations.pendingDelete}
        isDeleting={automations.isDeleting}
        onConfirm={automations.confirmDelete}
        onCancel={automations.cancelDelete}
      />
    </div>
  );
}
