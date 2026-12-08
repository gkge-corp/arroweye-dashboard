import apiRequest from "@/Server/Api";
import type {
  ApproveResult,
  CreateMeetingInput,
  MeetingDetail,
  MeetingListItem,
  MeetingSummary,
  ProjectSheet,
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
