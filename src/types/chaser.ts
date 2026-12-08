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
