"use client";

import type { FlowTemplate } from "@/types/automations";
import { TemplateCard } from "./template-card";

interface TemplatePickerProps {
  templates: FlowTemplate[];
  value: string;
  onChange: (templateId: string) => void;
}

/** Ready-made automations to start from, one card each. */
export function TemplatePicker({ templates, value, onChange }: TemplatePickerProps) {
  return (
    <div role="radiogroup" aria-label="Template" className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
      {templates.map((template) => (
        <TemplateCard
          key={template.id}
          template={template}
          isSelected={template.id === value}
          onSelect={() => onChange(template.id)}
        />
      ))}
    </div>
  );
}
