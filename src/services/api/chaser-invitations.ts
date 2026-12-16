import apiRequest from "@/Server/Api";
import type {
  GuestSheetCheck,
  GuestSyncResult,
  InvitationContent,
  InvitationDetail,
  InvitationGuest,
  InvitationImageUpload,
  InvitationInput,
  InvitationList,
  InvitationPreviewInput,
  RsvpAnswer,
  RsvpSummary,
  SendToGuestsInput,
  SendToGuestsResult,
} from "@/types/chaser-invitations";

const BASE = "/api/chaser/invitations";

export const getInvitations = () => apiRequest<InvitationList>({ method: "GET", url: BASE });

export const getInvitation = (id: string) =>
  apiRequest<InvitationDetail>({ method: "GET", url: `${BASE}/${id}`, skipErrorHandling: true });

export const createInvitation = (input: InvitationInput) => apiRequest<InvitationDetail>({ method: "POST", url: BASE, data: input });

export const updateInvitation = (id: string, input: InvitationInput) =>
  apiRequest<InvitationDetail>({ method: "PUT", url: `${BASE}/${id}`, data: input });

export const scheduleInvitation = (id: string) => apiRequest<InvitationDetail>({ method: "POST", url: `${BASE}/${id}/schedule` });

export const syncInvitation = (id: string) => apiRequest<GuestSyncResult>({ method: "POST", url: `${BASE}/${id}/sync` });

export const cancelInvitation = (id: string) => apiRequest<InvitationDetail>({ method: "POST", url: `${BASE}/${id}/cancel` });

export const deleteInvitation = (id: string) => apiRequest<void>({ method: "DELETE", url: `${BASE}/${id}` });

export const getInvitationGuests = (id: string) => apiRequest<InvitationGuest[]>({ method: "GET", url: `${BASE}/${id}/guests` });

export const sendToGuests = (id: string, input: SendToGuestsInput) =>
  apiRequest<SendToGuestsResult>({ method: "POST", url: `${BASE}/${id}/send`, data: input });

export const checkGuestSheet = (sheetUrl: string) =>
  apiRequest<GuestSheetCheck>({ method: "POST", url: `${BASE}/check-sheet`, data: { sheet_url: sheetUrl } });

export const createInvitationImageUpload = (fileName: string) =>
  apiRequest<InvitationImageUpload>({ method: "POST", url: `${BASE}/image-upload`, data: { file_name: fileName } });

export type InvitationEmail = "invitation" | "appreciation";

export const sendTestInvitation = (content: InvitationContent, email: InvitationEmail) =>
  apiRequest<{ sent_to: string }>({ method: "POST", url: `${BASE}/test-send`, data: { ...content, email } });

export const previewInvitationEmail = (content: InvitationPreviewInput, email: InvitationEmail) =>
  apiRequest<{ subject: string; html: string }>({ method: "POST", url: `${BASE}/preview`, data: { ...content, email }, silent: true });

export const getRsvp = (token: string) =>
  apiRequest<RsvpSummary>({
    method: "GET",
    url: `/api/chaser-rsvp/${encodeURIComponent(token)}`,
    requireToken: false,
    skipErrorHandling: true,
  });

export const submitRsvp = (token: string, answer: RsvpAnswer) =>
  apiRequest<{ message: string }>({
    method: "POST",
    url: `/api/chaser-rsvp/${encodeURIComponent(token)}`,
    data: { answer },
    requireToken: false,
    skipErrorHandling: true,
  });
