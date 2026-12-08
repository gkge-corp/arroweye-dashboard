"use client";

import { BaseEdge, EdgeLabelRenderer, getBezierPath, type EdgeProps } from "@xyflow/react";
import { Plus } from "lucide-react";
import { cn } from "@/lib/utils";
import type { StepEdge } from "@/lib/automations/flow-graph";
import { useFlowEditorContext } from "./flow-editor-context";

/** Curved connection with a + in the middle that inserts a step there. */
export function StepEdgeView({ id, sourceX, sourceY, targetX, targetY, sourcePosition, targetPosition, selected }: EdgeProps<StepEdge>) {
  const { insertEdgeId, onInsert } = useFlowEditorContext();
  const [path, labelX, labelY] = getBezierPath({ sourceX, sourceY, sourcePosition, targetX, targetY, targetPosition });
  const isInserting = insertEdgeId === id;

  return (
    <>
      <BaseEdge
        id={id}
        path={path}
        style={{ strokeWidth: 1.5, stroke: selected || isInserting ? "rgb(139 92 246)" : "rgb(161 161 170)" }}
      />
      <EdgeLabelRenderer>
        <button
          type="button"
          onClick={() => onInsert(id)}
          aria-label="Add a step here"
          style={{ transform: `translate(-50%, -50%) translate(${labelX}px, ${labelY}px)` }}
          className={cn(
            "nodrag nopan pointer-events-auto absolute flex size-6 items-center justify-center rounded-full border text-zinc-600 transition-colors",
            isInserting
              ? "border-violet-500 bg-violet-500 text-white"
              : "border-zinc-200 bg-white hover:border-violet-400 hover:text-violet-600 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-300",
          )}
        >
          <Plus className="size-3.5" />
        </button>
      </EdgeLabelRenderer>
    </>
  );
}
