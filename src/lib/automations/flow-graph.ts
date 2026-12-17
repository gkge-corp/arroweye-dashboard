import type { Edge, Node } from "@xyflow/react";
import type { FlowGraph, NodeSpec, RouterConfig } from "@/types/automations";

// Converts between the API's flow graph and React Flow's nodes/edges, plus the graph edits
// the editor makes (default settings, inserting a step on a connection).

export type StepData = { type: string; config: Record<string, unknown> };
export type StepNode = Node<StepData, "step">;
export type StepEdge = Edge<Record<string, never>, "step">;

export const STEP_WIDTH = 240;
/** Drag-and-drop data type for steps dragged from the palette. */
export const STEP_DRAG_TYPE = "application/x-chaser-step";
const COLUMN_GAP = 320;

export const toCanvas = (graph: FlowGraph) => ({
  nodes: graph.nodes.map<StepNode>((node) => ({
    id: node.id,
    type: "step",
    position: node.position,
    data: { type: node.type, config: node.config },
  })),
  edges: graph.edges.map<StepEdge>((edge) => ({ ...edge, type: "step" })),
});

export const toGraph = (nodes: StepNode[], edges: StepEdge[]): FlowGraph => ({
  nodes: nodes.map((node) => ({
    id: node.id,
    type: node.data.type,
    config: node.data.config,
    position: { x: Math.round(node.position.x), y: Math.round(node.position.y) },
  })),
  edges: edges.map((edge) => ({
    id: edge.id,
    source: edge.source,
    target: edge.target,
    sourceHandle: edge.sourceHandle ?? "next",
  })),
});

/** A node's outputs: the Router's come from its branches plus Otherwise. */
export const outputsOf = (spec: NodeSpec, config: Record<string, unknown>) => {
  if (spec.type !== "router") return spec.outputs;
  const { branches = [] } = config as Partial<RouterConfig>;
  return [...branches.map((branch) => ({ id: branch.id, label: branch.label })), { id: "otherwise", label: "Otherwise" }];
};

export const newId = (prefix: string) => `${prefix}-${Math.random().toString(36).slice(2, 8)}`;

export const edgeId = (source: string, handle: string, target: string) => `${source}-${handle}-${target}`;

export const defaultConfig = (spec: NodeSpec): Record<string, unknown> => {
  if (spec.type === "router") {
    const router: RouterConfig = {
      mode: "first",
      branches: [{ id: newId("b"), label: "Branch 1", conditions: [{ field: "priority", op: "gte", value: 4 }] }],
    };
    return { ...router };
  }
  return Object.fromEntries(
    spec.fields.flatMap((field): [string, unknown][] => {
      if (field.kind === "number") return [[field.key, field.default ?? field.min]];
      if (field.kind === "select") return [[field.key, field.options[0]?.value]];
      return [];
    }),
  );
};

/** Puts a new step on an existing connection: source → new step → old target. */
export const insertOnEdge = (edge: StepEdge, step: StepNode, firstOutput: string | undefined): StepEdge[] => [
  { id: edgeId(edge.source, edge.sourceHandle ?? "next", step.id), source: edge.source, target: step.id, sourceHandle: edge.sourceHandle ?? "next", type: "step" },
  ...(firstOutput
    ? [{ id: edgeId(step.id, firstOutput, edge.target), source: step.id, target: edge.target, sourceHandle: firstOutput, type: "step" as const }]
    : []),
];

/** Moves a node and every step after it one column right, so a new step fits where the node was. */
export const shiftFrom = (nodeId: string, nodes: StepNode[], edges: StepEdge[]): StepNode[] => {
  const moved = new Set<string>();
  const queue = [nodeId];
  while (queue.length) {
    const id = queue.shift()!;
    if (moved.has(id)) continue;
    moved.add(id);
    queue.push(...edges.filter((edge) => edge.source === id).map((edge) => edge.target));
  }
  return nodes.map((node) => (moved.has(node.id) ? { ...node, position: { x: node.position.x + COLUMN_GAP, y: node.position.y } } : node));
};

/** Next free spot to the right of a node, so a new step doesn't land on top of another. */
export const positionAfter = (node: StepNode | undefined, nodes: StepNode[]) => {
  const base = node ? { x: node.position.x + COLUMN_GAP, y: node.position.y } : { x: 0, y: 0 };
  let y = base.y;
  while (nodes.some((other) => Math.abs(other.position.x - base.x) < STEP_WIDTH && Math.abs(other.position.y - y) < 80)) y += 120;
  return { x: base.x, y };
};
