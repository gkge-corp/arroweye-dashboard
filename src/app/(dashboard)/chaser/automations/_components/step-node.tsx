"use client";

import { Handle, Position, type NodeProps } from "@xyflow/react";
import { TriangleAlert } from "lucide-react";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";
import { outputsOf, STEP_WIDTH, type StepNode } from "@/lib/automations/flow-graph";
import type { FlowFix, FlowWarning, NodeSpec } from "@/types/automations";
import { useFlowEditorContext } from "./flow-editor-context";
import { StepIcon } from "./step-icons";

const handleClassName =
  "!size-3.5 !border-2 !border-white !bg-zinc-400 transition-transform hover:!scale-125 hover:!bg-brand-500 dark:!border-zinc-900";

/** One-line summary of a step's settings, shown under its name. */
function summarize(spec: NodeSpec, config: Record<string, unknown>) {
  if (spec.type === "router") {
    const branches = (config.branches as unknown[] | undefined)?.length ?? 0;
    return `${branches} branch${branches === 1 ? "" : "es"} · ${config.mode === "all" ? "all matches" : "first match"}`;
  }
  const parts = spec.fields.flatMap((field) => {
    const value = config[field.key];
    if (value === undefined || value === "") return [];
    if (field.kind === "select") return [field.options.find((option) => option.value === value)?.label ?? String(value)];
    if (field.kind === "number") return [`${field.label}: ${value}${field.suffix ? ` ${field.suffix}` : ""}`];
    return [];
  });
  return parts.join(" · ") || spec.description;
}

/** Button text for a warning's fix, e.g. "Add Wait before" or "Add Notify project leads on No reply". */
function fixLabel(fix: FlowFix, stepLabel: string, outputs: { id: string; label: string }[]) {
  if (fix.type === "insert_before") return `Add ${stepLabel} before`;
  return `Add ${stepLabel} on ${outputs.find((output) => output.id === fix.handle)?.label ?? fix.handle}`;
}

function WarningTip({ nodeId, warnings, outputs }: { nodeId: string; warnings: FlowWarning[]; outputs: { id: string; label: string }[] }) {
  const { specOf, onFix } = useFlowEditorContext();
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <span aria-label="Check this step" className="nodrag shrink-0 text-amber-500">
          <TriangleAlert className="size-4" />
        </span>
      </TooltipTrigger>
      <TooltipContent side="top" className="max-w-64">
        <ul className="space-y-2">
          {warnings.map((warning) => (
            <li key={warning.message} className="space-y-1.5">
              <p>{warning.message}</p>
              <button
                type="button"
                onClick={(event) => {
                  // React events bubble out of the tooltip portal into the node, which would reselect it.
                  event.stopPropagation();
                  onFix(nodeId, warning.fix);
                }}
                className="rounded-md bg-background/15 px-2 py-1 font-medium hover:bg-background/25"
              >
                {fixLabel(warning.fix, specOf(warning.fix.step)?.label ?? warning.fix.step, outputs)}
              </button>
            </li>
          ))}
        </ul>
      </TooltipContent>
    </Tooltip>
  );
}

export function StepNodeView({ id, data, selected }: NodeProps<StepNode>) {
  const { specOf, problems, warnings } = useFlowEditorContext();
  const spec = specOf(data.type);
  if (!spec) return null;

  const outputs = outputsOf(spec, data.config);
  const hasProblem = problems.some((problem) => problem.node_id === id);
  const nodeWarnings = warnings.filter((warning) => warning.node_id === id);
  const labelled = outputs.length > 1;

  return (
    <div
      style={{ width: STEP_WIDTH }}
      className={cn(
        "rounded-xl border bg-white shadow-sm transition-colors dark:bg-zinc-900",
        selected ? "border-brand-500 ring-2 ring-brand-500/20" : "border-zinc-200 dark:border-zinc-700",
        hasProblem && !selected && "border-amber-400",
      )}
    >
      {spec.group !== "trigger" && <Handle type="target" position={Position.Left} className={handleClassName} />}

      <div className="flex items-center gap-3 p-3">
        <StepIcon type={spec.type} group={spec.group} />
        <div className="min-w-0 flex-1">
          <p className="truncate text-[13px] font-medium text-zinc-900 dark:text-zinc-100">{spec.label}</p>
          <p className="truncate text-[11px] text-zinc-500">{summarize(spec, data.config)}</p>
        </div>
        {nodeWarnings.length > 0 && <WarningTip nodeId={id} warnings={nodeWarnings} outputs={outputs} />}
      </div>

      {labelled ? (
        <ul className="border-t border-zinc-100 py-1 dark:border-zinc-800">
          {outputs.map((output) => (
            <li key={output.id} className="relative px-3 py-1 text-right text-[11px] text-zinc-500">
              {output.label}
              <Handle id={output.id} type="source" position={Position.Right} className={handleClassName} />
            </li>
          ))}
        </ul>
      ) : (
        outputs[0] && <Handle id={outputs[0].id} type="source" position={Position.Right} className={handleClassName} />
      )}
    </div>
  );
}
