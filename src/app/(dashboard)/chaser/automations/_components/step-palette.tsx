"use client";

import { STEP_DRAG_TYPE } from "@/lib/automations/flow-graph";
import type { FlowNodeGroup, NodeSpec } from "@/types/automations";
import { GROUP_LABEL, StepIcon } from "./step-icons";

const GROUPS: FlowNodeGroup[] = ["trigger", "logic", "action", "end"];

interface StepPaletteProps {
  specs: NodeSpec[];
  isInserting: boolean;
  onPick: (spec: NodeSpec) => void;
  onCancelInsert: () => void;
}

export function StepPalette({ specs, isInserting, onPick, onCancelInsert }: StepPaletteProps) {
  return (
    <aside className="flex w-60 shrink-0 flex-col gap-4 overflow-y-auto bg-white p-3 dark:bg-zinc-950">
      {isInserting && (
        <div className="rounded-lg bg-violet-50 p-2 text-[12px] text-violet-700 dark:bg-violet-500/10 dark:text-violet-300">
          Pick a step to insert on the selected connection.{" "}
          <button type="button" onClick={onCancelInsert} className="underline">
            Cancel
          </button>
        </div>
      )}
      {GROUPS.map((group) => (
        <div key={group} className="space-y-1">
          <p className="px-1 text-[11px] font-medium uppercase tracking-wide text-zinc-500">{GROUP_LABEL[group]}</p>
          {specs
            .filter((spec) => spec.group === group)
            .map((spec) => (
              <button
                key={spec.type}
                type="button"
                draggable
                onDragStart={(e) => {
                  e.dataTransfer.setData(STEP_DRAG_TYPE, spec.type);
                  e.dataTransfer.effectAllowed = "move";
                }}
                onClick={() => onPick(spec)}
                title={spec.description}
                className="flex w-full cursor-grab items-center gap-2 rounded-lg px-1.5 py-1.5 text-left text-[13px] text-zinc-800 hover:bg-zinc-100 active:cursor-grabbing dark:text-zinc-200 dark:hover:bg-zinc-800"
              >
                <StepIcon type={spec.type} group={spec.group} className="size-7" />
                <span className="truncate">{spec.label}</span>
              </button>
            ))}
        </div>
      ))}
      <p className="px-1 text-[11px] text-zinc-500">
        Drag a step onto the canvas, or click to add it after the selected step. A new trigger replaces the current one.
      </p>
    </aside>
  );
}
