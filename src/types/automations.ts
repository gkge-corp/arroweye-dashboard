import type { GuestRsvp } from "@/types/chaser-invitations";

export type FlowNodeGroup = "trigger" | "logic" | "action" | "end";

export type ConfigField =
  | { key: string; label: string; kind: "number"; min: number; max: number; default?: number; suffix?: string }
  | { key: string; label: string; kind: "select"; options: { value: string; label: string }[] }
  | { key: string; label: string; kind: "text"; placeholder?: string };

export interface NodeSpec {
  type: string;
  group: FlowNodeGroup;
  label: string;
  description: string;
  outputs: { id: string; label: string }[];
  fields: ConfigField[];
  scope: "task" | "weekly" | "guest" | "any";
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
  /** Set on guest automations: the event invitation they send for. */
  invitation: { id: string; title: string; status: string } | null;
  sheet_url: string | null;
  status: "draft" | "published" | "paused";
  trigger: string | null;
  trigger_type: string | null;
  step_count: number;
  /** In running order, without Finish steps. */
  step_types: string[];
  published_version: number | null;
  published_at: string | null;
  has_unpublished_changes: boolean;
  updated_at: string;
}

export interface FlowDetail extends FlowSummary {
  graph: FlowGraph;
  problems: GraphProblem[];
  /** Hints that don't block publishing, e.g. checking for a reply straight after the email. */
  warnings: FlowWarning[];
}

/** One-click fix for a warning: a step before the node, or a step on one of its outputs. */
export type FlowFix = { type: "insert_before"; step: string } | { type: "connect"; handle: string; step: string };

export interface FlowWarning extends GraphProblem {
  fix: FlowFix;
}

export interface FlowList {
  flows: FlowSummary[];
  /** Projects with a connected sheet, the ones a flow can run against. */
  projects: FlowProject[];
  /** Upcoming events with an invitation, for event automations. */
  invitations: FlowInvitation[];
}

export interface FlowInvitation {
  id: string;
  title: string;
  event_date: string;
  project: { id: number; title: string };
}

export interface NewFlowInput {
  campaign_id: number;
  name: string;
  template_id: string;
  /** Only for event templates. */
  invitation_id?: string;
}

export interface RunStep {
  node_id: string;
  label: string;
  /** Output followed ("next", a branch id), or "end" / "stopped". */
  outcome: string;
  detail: string | null;
  at?: string;
}

export interface FlowTaskRef {
  task_id: string;
  title: string | null;
}

export interface FlowTestResult {
  task: FlowTaskRef | null;
  tasks: FlowTaskRef[];
  /** Event automations are tested with one of the invitation's guests instead of a task. */
  guest?: FlowTestGuest;
  guests?: FlowTestGuest[];
  steps: RunStep[];
}

export interface FlowTestGuest {
  email: string;
  rsvp: GuestRsvp;
}

/** A ready-made automation to start from, with what it does step by step. */
export interface FlowTemplate {
  id: string;
  name: string;
  summary: string;
  steps: string[];
  step_types: string[];
  scope: NodeSpec["scope"];
}

/** An owner email rendered for one task, as it would go out. Nothing is sent. */
export interface EmailPreview {
  to: string | null;
  subject: string;
  html: string;
  task: FlowTaskRef;
  tasks: FlowTaskRef[];
}

export interface FlowRun {
  id: number;
  version: number;
  status: "running" | "waiting" | "done" | "cancelled" | "failed";
  task: FlowTaskRef | null;
  guest: { email: string } | null;
  started_at: string;
  finished_at: string | null;
  resume_at: string | null;
  error: string | null;
  steps: RunStep[];
}
