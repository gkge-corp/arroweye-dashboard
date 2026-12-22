export const TASK_STATUSES = [
  "Not started",
  "In progress",
  "Waiting",
  "Blocked",
  "Done",
  "Cancelled",
] as const;

export type TaskStatus = (typeof TASK_STATUSES)[number];

export const MEETING_TYPES = ["kickoff", "recurring", "other"] as const;
export type MeetingType = (typeof MEETING_TYPES)[number];

export type ConfirmationField =
  | "project"
  | "owner"
  | "due_date"
  | "match"
  | "completion"
  | "decision";

export interface ProjectSheet {
  connected: boolean;
  share_with: string;
  spreadsheet_id?: string;
  url?: string;
  last_synced_at?: string | null;
}

export interface TaskFields {
  title: string;
  owner: string | null;
  owner_email: string | null;
  due_date: string | null;
  priority: number | null;
  status: TaskStatus | null;
  waiting_on: string | null;
  next_action: string | null;
  phase: string | null;
  notes: string | null;
  depends_on: string[];
}

export interface TaskRef {
  id: number;
  task_id: string;
  campaign_id: number;
  title: string;
  owner: string | null;
  due_date: string | null;
  status: string;
  priority: number;
}

export interface ExtractedItem {
  id: number;
  kind: "action" | "decision" | "discussion";
  campaign_id: number | null;
  fields: TaskFields;
  source_sentence: string | null;
  match_task: TaskRef | null;
  needs_confirmation: ConfirmationField[];
  review_state: "pending" | "approved" | "rejected";
}

export interface MeetingSummary {
  meeting_id: string;
  campaign_id: number;
  event_id: number | null;
  meeting_date: string;
  meeting_type: MeetingType;
  status: "draft" | "extracted" | "reviewed" | "approved";
  recap_status: "none" | "draft" | "approved" | "sent";
  created_at: string;
}

export interface MeetingListItem extends MeetingSummary {
  projects: { id: number; title: string; code: string | null }[];
  actions: { pending: number; approved: number; rejected: number };
}

export interface MeetingDetail extends MeetingSummary {
  projects: { id: number; title: string; code: string | null; can_manage: boolean }[];
  minutes_text: string | null;
  minutes_url: string | null;
  extraction: { agenda: string[]; discussion: string[] } | null;
  recap: {
    subject: string | null;
    body: string | null;
    recipients: string[];
    status: MeetingSummary["recap_status"];
    sent_at: string | null;
    /** Recipients a sent recap didn't reach; sending again retries only these. */
    failed_recipients: string[];
  };
  items: ExtractedItem[];
  open_tasks: TaskRef[];
}

export interface CreateMeetingInput {
  campaign_ids: number[];
  meeting_date: string;
  meeting_type: MeetingType;
  minutes_text: string;
}

export interface UpdateItemInput {
  fields?: Partial<TaskFields>;
  campaign_id?: number;
  match_task_id?: number | null;
  confirmed?: ConfirmationField[];
  review_state?: "pending" | "rejected";
}

export interface SheetWriteResult {
  written: string[];
  conflicts: string[];
  failed: boolean;
}

export interface ApproveResult {
  approved: string[];
  sheet: Record<string, SheetWriteResult>;
  meeting: MeetingDetail;
}

export interface UpdateRecapInput {
  subject?: string;
  body?: string;
  recipients?: string[];
}

export type SyncIssueKind = "conflict" | "missing" | "invalid" | "unknown_row" | "error";

export interface SyncIssue {
  id: number;
  kind: SyncIssueKind;
  task: { task_id: string; title: string | null } | null;
  field: string | null;
  sheet_value: string | null;
  message: string | null;
  attempts: number;
  updated_at: string;
}

/** A project's task sheet, or an invitation's guest sheet (kind "guests", synced on its own). */
export interface SheetProject {
  kind: "tasks" | "guests";
  id: number;
  title: string;
  code: string | null;
  invitation: { id: string; title: string; status: string } | null;
  sheet_url: string;
  last_synced_at: string | null;
  sync_error: string | null;
  /** Task sheets only; removing one deletes the project's Chaser tasks and meetings. */
  can_disconnect: boolean;
  issues: SyncIssue[];
}

export interface SyncResult {
  updated: string[];
  written: string[];
  failed: boolean;
}

export type FollowUpState = "active" | "paused" | "resolved";

export type FollowUpAction = "pause" | "resume" | "resolve" | "reschedule" | "allow_external" | "block_external";

export type ReplyAnswer = "done" | "new_date" | "blocked" | "other";

export interface FollowUpEvent {
  id: number;
  kind: string;
  detail: string | null;
  actor: "chaser" | "owner" | "user";
  created_at: string;
}

export interface FollowUp {
  task: {
    task_id: string;
    title: string;
    owner: string | null;
    owner_email: string | null;
    due_date: string | null;
    status: string;
    next_follow_up_date: string | null;
  };
  project: { id: number; title: string };
  state: FollowUpState;
  commitment: string | null;
  last_sent_at: string | null;
  last_response: ReplyAnswer | null;
  last_response_at: string | null;
  allow_external: boolean;
  outside_team: boolean;
  history: FollowUpEvent[];
}

export interface FollowUpList {
  follow_ups: FollowUp[];
  projects: { id: number; title: string }[];
}

export interface ReplySummary {
  task_id: string;
  title: string;
  project: string;
  due_date: string | null;
  answered: boolean;
  closed: boolean;
}

export interface ReplyInput {
  answer: ReplyAnswer;
  date?: string;
  note?: string;
}

export type AttentionKind = "blocked" | "overdue" | "no_reply" | "outside_team" | "missing_owner" | "sync_issue" | "failed_run";

export interface AttentionItem {
  key: string;
  kind: AttentionKind;
  title: string;
  detail: string | null;
  project: { id: number; title: string };
  task: { task_id: string; title: string; owner: string | null; owner_email: string | null; due_date: string | null; priority: number } | null;
  since: string | null;
  link: { label: string; href: string } | null;
}
