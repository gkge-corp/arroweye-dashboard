import apiRequest from "@/Server/Api";
import type {
  ApproveResult,
  AttentionItem,
  CreateMeetingInput,
  FollowUp,
  FollowUpAction,
  FollowUpList,
  MeetingDetail,
  MeetingListItem,
  MeetingSummary,
  ProjectSheet,
  ReplyInput,
  ReplySummary,
  SheetProject,
  SyncResult,
  UpdateItemInput,
  UpdateRecapInput,
} from "@/types/chaser";

export const getProjectSheet = (campaignId: number) =>
  apiRequest<ProjectSheet>({
    method: "GET",
    url: `/api/chaser/projects/${campaignId}/sheet`,
    skipErrorHandling: true,
  });

export const connectProjectSheet = (campaignId: number, sheetUrl: string) =>
  apiRequest<ProjectSheet>({
    method: "PUT",
    url: `/api/chaser/projects/${campaignId}/sheet`,
    data: { sheet_url: sheetUrl },
  });

export const disconnectProjectSheet = (campaignId: number) =>
  apiRequest<ProjectSheet>({ method: "DELETE", url: `/api/chaser/projects/${campaignId}/sheet` });

export const getSheets = () => apiRequest<SheetProject[]>({ method: "GET", url: "/api/chaser/sheets" });

export const syncProjectSheet = (campaignId: number) =>
  apiRequest<SyncResult>({ method: "POST", url: `/api/chaser/projects/${campaignId}/sheet/sync` });

export const resolveSyncIssue = (issueId: number, keep?: "sheet" | "chaser") =>
  apiRequest<{ message: string }>({ method: "POST", url: `/api/chaser/sync-issues/${issueId}/resolve`, data: { keep } });

export const getProjectMeetings = (campaignId: number) =>
  apiRequest<MeetingSummary[]>({
    method: "GET",
    url: `/api/chaser/projects/${campaignId}/meetings`,
    skipErrorHandling: true,
  });

export const readMinutesPdf = (file: File) =>
  apiRequest<{ text: string; pages: number }>({
    method: "POST",
    url: "/api/chaser/minutes/pdf",
    data: file,
    headers: { "Content-Type": "application/pdf" },
  });

export const getMeetings = () => apiRequest<MeetingListItem[]>({ method: "GET", url: "/api/chaser/meetings" });

export const createMeeting = (input: CreateMeetingInput) =>
  apiRequest<MeetingDetail>({ method: "POST", url: "/api/chaser/meetings", data: input });

export const getMeeting = (meetingId: string) =>
  apiRequest<MeetingDetail>({
    method: "GET",
    url: `/api/chaser/meetings/${encodeURIComponent(meetingId)}`,
    skipErrorHandling: true,
  });

export const deleteMeeting = (meetingId: string) =>
  apiRequest<{ message: string }>({ method: "DELETE", url: `/api/chaser/meetings/${encodeURIComponent(meetingId)}` });

export const extractMeeting = (meetingId: string) =>
  apiRequest<MeetingDetail>({
    method: "POST",
    url: `/api/chaser/meetings/${encodeURIComponent(meetingId)}/extract`,
  });

export const updateMeetingItem = (meetingId: string, itemId: number, input: UpdateItemInput) =>
  apiRequest<MeetingDetail>({
    method: "PATCH",
    url: `/api/chaser/meetings/${encodeURIComponent(meetingId)}/items/${itemId}`,
    data: input,
  });

export const approveMeetingItems = (meetingId: string, itemIds: number[]) =>
  apiRequest<ApproveResult>({
    method: "POST",
    url: `/api/chaser/meetings/${encodeURIComponent(meetingId)}/approve`,
    data: { item_ids: itemIds },
  });

export const updateMeetingRecap = (meetingId: string, input: UpdateRecapInput) =>
  apiRequest<MeetingDetail>({
    method: "PATCH",
    url: `/api/chaser/meetings/${encodeURIComponent(meetingId)}/recap`,
    data: input,
  });

export const approveMeetingRecap = (meetingId: string) =>
  apiRequest<MeetingDetail>({
    method: "POST",
    url: `/api/chaser/meetings/${encodeURIComponent(meetingId)}/recap/approve`,
  });

export const sendMeetingRecap = (meetingId: string) =>
  apiRequest<{ sent: number; failed: string[]; meeting: MeetingDetail }>({
    method: "POST",
    url: `/api/chaser/meetings/${encodeURIComponent(meetingId)}/recap/send`,
  });

export const getFollowUps = () => apiRequest<FollowUpList>({ method: "GET", url: "/api/chaser/follow-ups" });

export const updateFollowUp = (taskId: string, action: FollowUpAction, date?: string) =>
  apiRequest<FollowUp>({
    method: "PATCH",
    url: `/api/chaser/follow-ups/${encodeURIComponent(taskId)}`,
    data: { action, date },
  });

// Public: the owner's reply link works without signing in, and shows its own errors.
export const getReply = (token: string) =>
  apiRequest<ReplySummary>({
    method: "GET",
    url: `/api/chaser-replies/${encodeURIComponent(token)}`,
    requireToken: false,
    skipErrorHandling: true,
  });

export const submitReply = (token: string, input: ReplyInput) =>
  apiRequest<{ message: string }>({
    method: "POST",
    url: `/api/chaser-replies/${encodeURIComponent(token)}`,
    data: input,
    requireToken: false,
    skipErrorHandling: true,
  });

export const getAttention = () => apiRequest<{ items: AttentionItem[] }>({ method: "GET", url: "/api/chaser/attention" });

export const snoozeAttention = (item: AttentionItem, days: number) =>
  apiRequest<{ until: string }>({
    method: "POST",
    url: "/api/chaser/attention/snooze",
    data: { key: item.key, campaign_id: item.project.id, days },
  });
