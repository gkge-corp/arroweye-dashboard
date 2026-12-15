"use client";

import { createContext, useContext } from "react";
import type { FlowFix, FlowWarning, GraphProblem, NodeSpec } from "@/types/automations";

// What custom nodes and edges need from the editor; React Flow renders them outside our props.
export type FlowEditorContextValue = {
  specOf: (type: string) => NodeSpec | undefined;
  problems: GraphProblem[];
  warnings: FlowWarning[];
  onFix: (nodeId: string, fix: FlowFix) => void;
  insertEdgeId: string | null;
  onInsert: (edgeId: string) => void;
};

export const FlowEditorContext = createContext<FlowEditorContextValue | null>(null);

export function useFlowEditorContext() {
  const value = useContext(FlowEditorContext);
  if (!value) throw new Error("useFlowEditorContext must be used inside FlowEditorContext");
  return value;
}
