"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import type { FlowProject, FlowSummary } from "@/types/automations";
import { ProjectField } from "./project-field";

interface DeleteAutomationDialogProps {
  flow: FlowSummary | null;
  isDeleting: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

export function DeleteAutomationDialog({ flow, isDeleting, onConfirm, onCancel }: DeleteAutomationDialogProps) {
  return (
    <Dialog open={Boolean(flow)} onOpenChange={(open) => !open && onCancel()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle className="text-[16px]">Delete “{flow?.name}”?</DialogTitle>
          <DialogDescription className="text-[13px]">
            {flow?.status === "published"
              ? "It's live. Chaser stops following it straight away. This can't be undone."
              : "This can't be undone."}
          </DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <Button variant="outline" size="lg" onClick={onCancel}>
            Cancel
          </Button>
          <Button variant="destructive" size="lg" disabled={isDeleting} onClick={onConfirm}>
            {isDeleting ? "Deleting…" : "Delete"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

interface PauseAutomationDialogProps {
  name: string;
  isOpen: boolean;
  isPausing: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

export function PauseAutomationDialog({ name, isOpen, isPausing, onConfirm, onCancel }: PauseAutomationDialogProps) {
  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onCancel()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle className="text-[16px]">Pause “{name}”?</DialogTitle>
          <DialogDescription className="text-[13px]">
            It stops running and sends nothing while it&apos;s paused. Anything partway through carries on when you resume it.
          </DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <Button variant="outline" size="lg" onClick={onCancel}>
            Cancel
          </Button>
          <Button size="lg" disabled={isPausing} onClick={onConfirm}>
            {isPausing ? "Pausing…" : "Pause"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

interface DuplicateAutomationDialogProps {
  flow: FlowSummary | null;
  projects: FlowProject[];
  isDuplicating: boolean;
  onConfirm: (campaignId: number) => void;
  onCancel: () => void;
}

function DuplicateForm({ flow, projects, isDuplicating, onConfirm, onCancel }: DuplicateAutomationDialogProps & { flow: FlowSummary }) {
  const firstOther = projects.find((project) => project.id !== flow.project.id) ?? projects[0];
  // An event automation's copy stays with its invitation, so only the others can change project.
  const [projectId, setProjectId] = useState(flow.invitation ? String(flow.project.id) : firstOther ? String(firstOther.id) : "");

  return (
    <form
      className="grid gap-4"
      onSubmit={(e) => {
        e.preventDefault();
        if (projectId) onConfirm(Number(projectId));
      }}
    >
      <DialogHeader>
        <DialogTitle className="text-[16px]">Duplicate “{flow.name}”</DialogTitle>
        <DialogDescription className="text-[13px]">
          {flow.invitation ? `The copy emails the guests of ${flow.invitation.title} too.` : "The copy runs against the project's own sheet."}{" "}
          It starts as a draft, so publish it when it&apos;s ready.
        </DialogDescription>
      </DialogHeader>
      {!flow.invitation && <ProjectField projects={projects} value={projectId} onChange={setProjectId} />}
      <DialogFooter>
        <Button type="button" variant="outline" size="lg" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit" size="lg" disabled={!projectId || isDuplicating}>
          {isDuplicating ? "Duplicating…" : "Duplicate"}
        </Button>
      </DialogFooter>
    </form>
  );
}

export function DuplicateAutomationDialog(props: DuplicateAutomationDialogProps) {
  const { flow, onCancel } = props;
  return (
    <Dialog open={Boolean(flow)} onOpenChange={(open) => !open && onCancel()}>
      <DialogContent>{flow && <DuplicateForm {...props} flow={flow} />}</DialogContent>
    </Dialog>
  );
}
