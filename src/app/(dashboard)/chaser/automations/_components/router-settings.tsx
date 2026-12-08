"use client";

import { Plus, Trash2, X } from "lucide-react";
import { newId } from "@/lib/automations/flow-graph";
import type { RouterBranch, RouterCondition, RouterConfig, RouterFieldSpec } from "@/types/automations";
import { inputClassName, labelClassName } from "../../_components/field-classes";
import { OptionSelect } from "../../_components/option-select";

const OP_LABELS: Record<RouterCondition["op"], string> = { eq: "is", neq: "is not", gte: "at least", lte: "at most" };

interface RouterSettingsProps {
  config: RouterConfig;
  fields: RouterFieldSpec[];
  onChange: (config: RouterConfig) => void;
}

function ConditionRow({
  condition,
  fields,
  onChange,
  onRemove,
}: {
  condition: RouterCondition;
  fields: RouterFieldSpec[];
  onChange: (condition: RouterCondition) => void;
  onRemove?: () => void;
}) {
  const spec = fields.find((field) => field.field === condition.field) ?? fields[0];
  const pickField = (field: RouterFieldSpec) =>
    onChange({
      field: field.field,
      op: field.ops[0],
      value: field.kind === "number" ? 1 : field.kind === "boolean" ? true : (field.options?.[0] ?? ""),
    });

  return (
    <div className="flex items-center gap-1.5">
      <OptionSelect
        value={spec.field}
        onChange={(value) => pickField(fields.find((field) => field.field === value)!)}
        options={fields.map((field) => ({ value: field.field, label: field.label }))}
        className="h-8 flex-[1.4] px-2 text-[12px]"
      />
      {spec.kind !== "boolean" && (
        <OptionSelect
          value={condition.op}
          onChange={(value) => onChange({ ...condition, op: value as RouterCondition["op"] })}
          options={spec.ops.map((op) => ({ value: op, label: OP_LABELS[op] }))}
          className="h-8 flex-1 px-2 text-[12px]"
        />
      )}
      {spec.kind === "number" && (
        <input
          type="number"
          value={Number(condition.value)}
          onChange={(e) => onChange({ ...condition, value: Number(e.target.value) })}
          className={`${inputClassName} h-8 w-14 px-2 text-[12px]`}
        />
      )}
      {spec.kind === "select" && (
        <OptionSelect
          value={String(condition.value)}
          onChange={(value) => onChange({ ...condition, value })}
          options={(spec.options ?? []).map((option) => ({ value: option, label: option }))}
          className="h-8 flex-1 px-2 text-[12px]"
        />
      )}
      {spec.kind === "boolean" && (
        <OptionSelect
          value={String(condition.value)}
          onChange={(value) => onChange({ ...condition, op: "eq", value: value === "true" })}
          options={[
            { value: "true", label: "Yes" },
            { value: "false", label: "No" },
          ]}
          className="h-8 flex-1 px-2 text-[12px]"
        />
      )}
      {onRemove && (
        <button type="button" onClick={onRemove} aria-label="Remove condition" className="text-zinc-400 hover:text-zinc-700">
          <X className="size-3.5" />
        </button>
      )}
    </div>
  );
}

export function RouterSettings({ config, fields, onChange }: RouterSettingsProps) {
  const setBranch = (index: number, branch: RouterBranch) =>
    onChange({ ...config, branches: config.branches.map((item, i) => (i === index ? branch : item)) });

  const addBranch = () =>
    onChange({
      ...config,
      branches: [
        ...config.branches,
        { id: newId("b"), label: `Branch ${config.branches.length + 1}`, conditions: [{ field: "priority", op: "gte", value: 4 }] },
      ],
    });

  return (
    <div className="space-y-4">
      <label className="block space-y-1">
        <span className={labelClassName}>Run</span>
        <OptionSelect
          value={config.mode}
          onChange={(value) => onChange({ ...config, mode: value as RouterConfig["mode"] })}
          options={[
            { value: "first", label: "Only the first matching branch" },
            { value: "all", label: "Every matching branch" },
          ]}
        />
      </label>

      <div className="space-y-2">
        <span className={labelClassName}>Branches (checked top to bottom)</span>
        {config.branches.map((branch, index) => (
          <div key={branch.id} className="space-y-2 rounded-lg border border-zinc-200 p-2 dark:border-zinc-700">
            <div className="flex items-center gap-1.5">
              <input
                value={branch.label}
                onChange={(e) => setBranch(index, { ...branch, label: e.target.value })}
                className={`${inputClassName} h-8 px-2 text-[13px] font-medium`}
              />
              {config.branches.length > 1 && (
                <button
                  type="button"
                  aria-label="Remove branch"
                  onClick={() => onChange({ ...config, branches: config.branches.filter((_, i) => i !== index) })}
                  className="text-zinc-400 hover:text-red-600"
                >
                  <Trash2 className="size-4" />
                </button>
              )}
            </div>
            <p className="text-[11px] text-zinc-500">When all of these are true</p>
            {branch.conditions.map((condition, conditionIndex) => (
              <ConditionRow
                key={conditionIndex}
                condition={condition}
                fields={fields}
                onChange={(next) =>
                  setBranch(index, { ...branch, conditions: branch.conditions.map((item, i) => (i === conditionIndex ? next : item)) })
                }
                onRemove={
                  branch.conditions.length > 1
                    ? () => setBranch(index, { ...branch, conditions: branch.conditions.filter((_, i) => i !== conditionIndex) })
                    : undefined
                }
              />
            ))}
            <button
              type="button"
              onClick={() => setBranch(index, { ...branch, conditions: [...branch.conditions, { field: "status", op: "eq", value: "Blocked" }] })}
              className="text-[12px] text-violet-600 hover:underline"
            >
              + Add condition
            </button>
          </div>
        ))}
        <button
          type="button"
          onClick={addBranch}
          className="flex w-full items-center justify-center gap-1 rounded-lg border border-dashed border-zinc-300 py-2 text-[12px] text-zinc-600 hover:border-violet-400 hover:text-violet-600 dark:border-zinc-700 dark:text-zinc-300"
        >
          <Plus className="size-3.5" /> Add branch
        </button>
        <p className="text-[11px] text-zinc-500">Tasks matching no branch go down Otherwise.</p>
      </div>
    </div>
  );
}
