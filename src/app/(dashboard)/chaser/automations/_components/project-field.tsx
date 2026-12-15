"use client";

import { CONNECT_SHEET_PATH } from "@/hooks/chaser/use-connect-sheet";
import type { FlowProject } from "@/types/automations";
import { labelClassName } from "../../_components/field-classes";
import { OptionSelect } from "../../_components/option-select";
import { MissingHint } from "./missing-hint";

interface ProjectFieldProps {
  projects: FlowProject[];
  value: string;
  onChange: (projectId: string) => void;
}

export function ProjectField({ projects, value, onChange }: ProjectFieldProps) {
  return (
    <div className="space-y-1">
      <div className="flex items-baseline justify-between gap-2">
        <span className={labelClassName}>Project</span>
        <MissingHint
          label="Not seeing a project?"
          explanation="Automations read tasks from a project's Google Sheet, so only projects with a connected sheet are listed. Connect one and the project shows up here."
          href={CONNECT_SHEET_PATH}
          action="Connect a sheet"
        />
      </div>
      <OptionSelect
        value={value}
        onChange={onChange}
        options={projects.map((project) => ({ value: String(project.id), label: project.title }))}
        placeholder="Pick a project"
        aria-label="Project"
      />
    </div>
  );
}
