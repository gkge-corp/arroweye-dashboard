import { DEFAULT_APPRECIATION } from "@/lib/chaser/appreciation-defaults";
import { DEFAULT_INVITATION } from "@/lib/mailer/invitation-template";
import type { AppreciationContent } from "@/types/chaser-invitations";
import type { InvitationDesign, InvitationFields } from "@/types/mailer";

const STORAGE_KEY = "arroweye-invitation-draft";

/** A new invitation not saved yet; saved ones live in Chaser. */
export interface InvitationDraft {
  projectId: number | null;
  eventId: number | null;
  sheetUrl: string;
  sendOn: string;
  invitation: InvitationFields;
  appreciation: AppreciationContent;
  appreciationDesign: InvitationDesign | null;
}

export const readInvitationDraft = (): InvitationDraft | null => {
  if (typeof window === "undefined") return null;

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;

    const draft = JSON.parse(raw) as Partial<InvitationDraft>;
    return {
      projectId: Number(draft.projectId) || null,
      eventId: Number(draft.eventId) || null,
      sheetUrl: String(draft.sheetUrl ?? ""),
      sendOn: String(draft.sendOn ?? ""),
      invitation: { ...DEFAULT_INVITATION, ...draft.invitation },
      appreciation: { ...DEFAULT_APPRECIATION, ...draft.appreciation },
      appreciationDesign: draft.appreciationDesign ?? null,
    };
  } catch (error) {
    console.error("Failed to read the invitation draft:", error);
    return null;
  }
};

export const writeInvitationDraft = (draft: InvitationDraft) => {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(draft));
  } catch (error) {
    console.error("Failed to save the invitation draft:", error);
  }
};

export const clearInvitationDraft = () => {
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch (error) {
    console.error("Failed to clear the invitation draft:", error);
  }
};
