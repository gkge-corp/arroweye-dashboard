export type FlowNodeGroup = "trigger" | "logic" | "action" | "end";

export type ConfigField =
  | { key: string; label: string; kind: "number"; min: number; max: number; suffix?: string }
  | { key: string; label: string; kind: "select"; options: { value: string; label: string }[] }
  | { key: string; label: string; kind: "text"; placeholder?: string };

export interface NodeSpec {
  type: string;
  group: FlowNodeGroup;
  label: string;
  description: string;
  outputs: { id: string; label: string }[];
  fields: ConfigField[];
  scope: "task" | "weekly" | "any";
}

export interface RouterFieldSpec {
  field: string;
  label: string;
  kind: "number" | "select" | "boolean";
  ops: ("eq" | "neq" | "gte" | "lte")[];
  options?: string[];
}

export interface FlowCatalog {
  nodes: NodeSpec[];
  router_fields: RouterFieldSpec[];
}

export interface RouterCondition {
  field: string;
  op: "eq" | "neq" | "gte" | "lte";
  value: string | number | boolean;
}

export interface RouterBranch {
  id: string;
  label: string;
  conditions: RouterCondition[];
}

export interface RouterConfig {
  mode: "first" | "all";
  branches: RouterBranch[];
}

export interface GraphNode {
  id: string;
  type: string;
  config: Record<string, unknown>;
  position: { x: number; y: number };
}

export interface GraphEdge {
  id: string;
  source: string;
  target: string;
  sourceHandle: string;
}

export interface FlowGraph {
  nodes: GraphNode[];
  edges: GraphEdge[];
}

export interface GraphProblem {
  node_id: string | null;
  message: string;
}

export interface FlowProject {
  id: number;
  title: string;
  code: string | null;
}

export interface FlowSummary {
  id: string;
  name: string;
  project: FlowProject;
  sheet_url: string | null;
  status: "draft" | "published" | "paused";
  trigger: string | null;
  trigger_type: string | null;
  step_count: number;
  published_version: number | null;
  published_at: string | null;
  has_unpublished_changes: boolean;
  updated_at: string;
}

export interface FlowDetail extends FlowSummary {
  graph: FlowGraph;
  problems: GraphProblem[];
}

export interface FlowList {
  flows: FlowSummary[];
  /** Projects with a connected sheet, the ones a flow can run against. */
  projects: FlowProject[];
}
