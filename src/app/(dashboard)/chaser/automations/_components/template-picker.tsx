"use client";

import { cn } from "@/lib/utils";
import type { FlowTemplate } from "@/types/automations";
import { labelClassName } from "../../_components/field-classes";

interface TemplatePickerProps {
  templates: FlowTemplate[];
  value: string;
  onChange: (templateId: string) => void;
}

/** Ready-made automations on the left; what the chosen one does, step by step, on the right. */
export function TemplatePicker({ templates, value, onChange }: TemplatePickerProps) {
  const selected = templates.find((template) => template.id === value);

  return (
    <div className="grid gap-3 sm:grid-cols-2">
      <div role="radiogroup" aria-label="Template" className="min-w-0 space-y-1.5">
        <span className={labelClassName}>Start from</span>
        {templates.map((template) => (
          <button
            key={template.id}
            type="button"
            role="radio"
            aria-checked={template.id === value}
            onClick={() => onChange(template.id)}
            className={cn(
              "block w-full rounded-lg border px-3 py-2 text-left transition-colors outline-none focus-visible:ring-2 focus-visible:ring-brand-500/25",
              template.id === value
                ? "border-brand-500 bg-brand-50 dark:bg-brand-500/10"
                : "border-zinc-200 hover:bg-zinc-50 dark:border-zinc-700 dark:hover:bg-zinc-800",
            )}
          >
            <span className="block text-[13px] font-medium">{template.name}</span>
            <span className="block text-[12px] text-zinc-500">{template.summary}</span>
          </button>
        ))}
      </div>

      {selected && (
        <div className="min-w-0 rounded-lg bg-zinc-50 p-3 dark:bg-zinc-900">
          <span className={labelClassName}>What it does</span>
          <ol className="mt-2 space-y-2">
            {selected.steps.map((step, index) => (
              <li key={index} className="flex gap-2 text-[13px]">
                <span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-brand-100 text-[11px] font-medium text-brand-700 dark:bg-brand-950 dark:text-brand-300">
                  {index + 1}
                </span>
                <span className="text-zinc-700 dark:text-zinc-300">{step}</span>
              </li>
            ))}
          </ol>
          <p className="mt-3 text-[12px] text-zinc-500">You can change any step after it&apos;s created.</p>
        </div>
      )}
    </div>
  );
}
