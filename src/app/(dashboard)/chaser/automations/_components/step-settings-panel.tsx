"use client";

import { Trash2, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { StepNode } from "@/lib/automations/flow-graph";
import type { ConfigField, GraphProblem, NodeSpec, RouterConfig, RouterFieldSpec } from "@/types/automations";
import { inputClassName, labelClassName } from "../../_components/field-classes";
import { OptionSelect } from "../../_components/option-select";
import { EmailPreviewDialog } from "./email-preview-dialog";
import { RouterSettings } from "./router-settings";
import { StepIcon } from "./step-icons";

interface StepSettingsPanelProps {
  flowId: string;
  node: StepNode;
  spec: NodeSpec;
  routerFields: RouterFieldSpec[];
  problems: GraphProblem[];
  onChange: (config: Record<string, unknown>) => void;
  onRemove: () => void;
  onClose: () => void;
}

function FieldInput({ field, value, onChange }: { field: ConfigField; value: unknown; onChange: (value: unknown) => void }) {
  if (field.kind === "select") {
    return (
      <OptionSelect value={String(value ?? "")} onChange={onChange} options={field.options} />
    );
  }
  if (field.kind === "number") {
    return (
      <div className="flex items-center gap-2">
        <input
          type="number"
          min={field.min}
          max={field.max}
          value={Number(value ?? field.min)}
          onChange={(e) => onChange(Number(e.target.value))}
          className={inputClassName}
        />
        {field.suffix && <span className="text-[13px] text-zinc-500">{field.suffix}</span>}
      </div>
    );
  }
  return (
    <input
      value={String(value ?? "")}
      placeholder={field.placeholder}
      onChange={(e) => onChange(e.target.value)}
      className={inputClassName}
    />
  );
}

export function StepSettingsPanel({ flowId, node, spec, routerFields, problems, onChange, onRemove, onClose }: StepSettingsPanelProps) {
  const config = node.data.config;

  return (
    <aside className="flex w-80 shrink-0 flex-col gap-4 overflow-y-auto bg-white p-4 dark:bg-zinc-950">
      <header className="flex items-start gap-3">
        <StepIcon type={spec.type} group={spec.group} />
        <div className="min-w-0 flex-1">
          <p className="text-[14px] font-medium">{spec.label}</p>
          <p className="text-[12px] text-zinc-500">{spec.description}</p>
        </div>
        <button type="button" onClick={onClose} aria-label="Close settings" className="text-zinc-400 hover:text-zinc-700">
          <X className="size-4" />
        </button>
      </header>

      {problems.map((problem, index) => (
        <p key={index} className="rounded-lg bg-amber-50 p-2 text-[12px] text-amber-800 dark:bg-amber-500/10 dark:text-amber-300">
          {problem.message}
        </p>
      ))}

      {spec.type === "router" ? (
        <RouterSettings config={config as unknown as RouterConfig} fields={routerFields} onChange={(next) => onChange({ ...next })} />
      ) : (
        spec.fields.map((field) => (
          <label key={field.key} className="block space-y-1">
            <span className={labelClassName}>{field.label}</span>
            <FieldInput field={field} value={config[field.key]} onChange={(value) => onChange({ ...config, [field.key]: value })} />
          </label>
        ))
      )}

      {spec.type === "email_owner" && typeof config.template === "string" && (
        <EmailPreviewDialog flowId={flowId} template={config.template} />
      )}

      {spec.fields.length === 0 && spec.type !== "router" && (
        <p className="text-[12px] text-zinc-500">This step has no settings.</p>
      )}

      {spec.group !== "trigger" && (
        <Button variant="destructive" size="lg" className="mt-auto" onClick={onRemove}>
          <Trash2 /> Remove step
        </Button>
      )}
    </aside>
  );
}
