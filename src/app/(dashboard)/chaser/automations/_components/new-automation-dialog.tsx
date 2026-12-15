"use client";

import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { TEMPLATE_GROUPS, useNewAutomation } from "@/hooks/chaser/use-new-automation";
import { cn } from "@/lib/utils";
import type { FlowInvitation, FlowProject, FlowTemplate, NewFlowInput } from "@/types/automations";
import { TemplateGridSkeleton } from "../../_components/chaser-skeletons";
import { inputClassName, labelClassName } from "../../_components/field-classes";
import { EventField } from "./event-field";
import { ProjectField } from "./project-field";
import { TemplatePicker } from "./template-picker";

interface NewAutomationDialogProps {
  projects: FlowProject[];
  invitations: FlowInvitation[];
  templates: FlowTemplate[];
  isLoadingTemplates: boolean;
  isTemplatesError: boolean;
  isCreating: boolean;
  onCreate: (input: NewFlowInput) => void;
}

export function NewAutomationDialog({
  projects,
  invitations,
  templates,
  isLoadingTemplates,
  isTemplatesError,
  isCreating,
  onCreate,
}: NewAutomationDialogProps) {
  const form = useNewAutomation({ projects, invitations, templates });

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button size="lg" className="h-10 px-4">
          <Plus /> New automation
        </Button>
      </DialogTrigger>
      <DialogContent className="max-h-[calc(100dvh-2rem)] overflow-y-auto sm:max-w-[min(64rem,calc(100%-2rem))]">
        <form
          className="grid min-w-0 gap-4"
          onSubmit={(e) => {
            e.preventDefault();
            if (form.input && !isCreating) onCreate(form.input);
          }}
        >
          <DialogHeader>
            <DialogTitle className="text-[16px]">New automation</DialogTitle>
            <DialogDescription className="text-[13px]">
              Pick a starting point. It starts as a draft, and nothing runs until you publish it.
            </DialogDescription>
          </DialogHeader>

          <div className="flex gap-1">
            {TEMPLATE_GROUPS.map(({ scope, label }) => (
              <button
                key={scope}
                type="button"
                aria-pressed={form.group === scope}
                onClick={() => form.setGroup(scope)}
                className={cn(
                  "rounded-md px-3 py-1.5 text-[13px] font-medium outline-none focus-visible:ring-2 focus-visible:ring-brand-500/25",
                  form.group === scope
                    ? "bg-zinc-100 text-zinc-950 dark:bg-zinc-800 dark:text-zinc-50"
                    : "text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100",
                )}
              >
                {label}
              </button>
            ))}
          </div>

          {/* Two rows tall, so switching groups doesn't resize the dialog. */}
          <div className="lg:min-h-[22rem]">
            {isLoadingTemplates ? (
              <TemplateGridSkeleton />
            ) : isTemplatesError ? (
              <p className="text-[14px] text-zinc-500">Templates could not be loaded.</p>
            ) : (
              <TemplatePicker templates={form.groupTemplates} value={form.template?.id ?? ""} onChange={form.setTemplateId} />
            )}
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <label className="space-y-1">
              <span className={`block ${labelClassName}`}>Name</span>
              <input
                value={form.name}
                onChange={(e) => form.setName(e.target.value)}
                placeholder={form.template?.name ?? "e.g. Deadline reminders"}
                className={inputClassName}
              />
            </label>
            {form.isEvent ? (
              <EventField invitations={invitations} value={form.invitationId} onChange={form.setInvitationId} />
            ) : (
              <ProjectField projects={projects} value={form.projectId} onChange={form.setProjectId} />
            )}
          </div>
          <DialogFooter>
            <Button type="submit" size="lg" className="h-10 px-4" disabled={!form.input || isCreating}>
              {isCreating ? "Creating…" : "Create and open"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
