"use client";

import { Check, CircleCheck } from "lucide-react";
import { cn } from "@/lib/utils";
import type { FlowTemplate } from "@/types/automations";
import { panelCardClassName, panelClassName, panelIconClassName } from "../../_components/field-classes";
import { StepFlow } from "./step-flow";
import { ICONS } from "./step-icons";

interface TemplateCardProps {
  template: FlowTemplate;
  isSelected: boolean;
  onSelect: () => void;
}

export function TemplateCard({ template, isSelected, onSelect }: TemplateCardProps) {
  const TriggerIcon = ICONS[template.step_types[0]] ?? CircleCheck;

  return (
    <label
      className={cn(
        panelCardClassName,
        "relative cursor-pointer transition-[border-color,box-shadow] has-[:focus-visible]:ring-4 has-[:focus-visible]:ring-brand-500/25",
        isSelected
          ? "border-brand-500 ring-1 ring-brand-500"
          : "border-zinc-200 hover:border-zinc-300 hover:shadow-sm dark:border-zinc-700 dark:hover:border-zinc-600",
      )}
    >
      <input type="radio" name="template" value={template.id} checked={isSelected} onChange={onSelect} className="sr-only" />

      <span className={panelClassName}>
        <span className="flex items-center gap-3">
          <span className={panelIconClassName}>
            <TriggerIcon className="size-5" />
          </span>
          <span className="min-w-0 flex-1 text-[15px] font-medium leading-tight text-zinc-950 dark:text-zinc-50">{template.name}</span>
          {isSelected && (
            <span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-brand-500 text-white">
              <Check className="size-3" strokeWidth={3} />
            </span>
          )}
        </span>
        <span className="text-[13px] leading-normal text-zinc-600 dark:text-zinc-400">{template.summary}</span>
      </span>

      <span className="flex items-center justify-between gap-2 px-4 py-2.5">
        <StepFlow types={template.step_types} />
        <span className="shrink-0 text-[12px] tabular-nums text-zinc-500">{template.step_types.length} steps</span>
      </span>
    </label>
  );
}
