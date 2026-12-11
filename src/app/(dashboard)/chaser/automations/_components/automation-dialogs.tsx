"use client";

import { Plus } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import type { FlowProject, FlowSummary, FlowTemplate } from "@/types/automations";
import { inputClassName, labelClassName } from "../../_components/field-classes";
import { OptionSelect } from "../../_components/option-select";
import { TemplatePicker } from "./template-picker";

const projectOptions = (projects: FlowProject[]) =>
  projects.map((project) => ({ value: String(project.id), label: project.title }));

interface NewAutomationDialogProps {
  projects: FlowProject[];
  templates: FlowTemplate[];
  isCreating: boolean;
  onCreate: (campaignId: number, name: string, templateId: string) => void;
}

export function NewAutomationDialog({ projects, templates, isCreating, onCreate }: NewAutomationDialogProps) {
  const [name, setName] = useState("");
  const [projectId, setProjectId] = useState(projects.length === 1 ? String(projects[0].id) : "");
  const [templateId, setTemplateId] = useState("simple_reminder");
  const template = templates.find((item) => item.id === templateId);
  // A blank name takes the template's name.
  const finalName = name.trim() || template?.name || "";
  const canCreate = Boolean(finalName && projectId) && !isCreating;

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button size="lg" className="h-10 px-4">
          <Plus /> New automation
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-3xl">
        <form
          className="grid min-w-0 gap-4"
          onSubmit={(e) => {
            e.preventDefault();
            if (canCreate) onCreate(Number(projectId), finalName, templateId);
          }}
        >
          <DialogHeader>
            <DialogTitle className="text-[16px]">New automation</DialogTitle>
            <DialogDescription className="text-[13px]">
              Pick a starting point. It runs against one project&apos;s sheet, starts as a draft, and nothing runs until you
              publish it.
            </DialogDescription>
          </DialogHeader>
          <TemplatePicker templates={templates} value={templateId} onChange={setTemplateId} />
          <label className="space-y-1">
            <span className={labelClassName}>Name</span>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder={template?.name ?? "e.g. Deadline reminders"}
              className={inputClassName}
            />
          </label>
          <label className="space-y-1">
            <span className={labelClassName}>Project</span>
            <OptionSelect
              value={projectId}
              onChange={setProjectId}
              options={projectOptions(projects)}
              placeholder="Pick a project"
              aria-label="Project"
            />
            <span className="block text-[12px] text-zinc-500">Only projects with a connected sheet are listed.</span>
          </label>
          <DialogFooter>
            <Button type="submit" size="lg" className="h-10 px-4" disabled={!canCreate}>
              {isCreating ? "Creating…" : "Create and open"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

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

interface DuplicateAutomationDialogProps {
  flow: FlowSummary | null;
  projects: FlowProject[];
  isDuplicating: boolean;
  onConfirm: (campaignId: number) => void;
  onCancel: () => void;
}

function DuplicateForm({ flow, projects, isDuplicating, onConfirm, onCancel }: DuplicateAutomationDialogProps & { flow: FlowSummary }) {
  const firstOther = projects.find((project) => project.id !== flow.project.id) ?? projects[0];
  const [projectId, setProjectId] = useState(firstOther ? String(firstOther.id) : "");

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
          The copy runs against the project&apos;s own sheet. It starts as a draft, so publish it when it&apos;s ready.
        </DialogDescription>
      </DialogHeader>
      <label className="space-y-1">
        <span className={labelClassName}>Project</span>
        <OptionSelect value={projectId} onChange={setProjectId} options={projectOptions(projects)} placeholder="Pick a project" aria-label="Project" />
      </label>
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
