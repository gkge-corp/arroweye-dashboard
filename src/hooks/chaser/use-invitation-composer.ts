"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import axios from "axios";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { toast } from "sonner";

import { useInvitationImage } from "@/hooks/chaser/use-invitation-image";
import { useSendNow } from "@/hooks/chaser/use-send-now";
import { useSyncGuests } from "@/hooks/chaser/use-sync-guests";
import { INVITATIONS_KEY, invitationKey, useInvitationsQuery } from "@/hooks/chaser/use-invitations";
import { toInvitationEventFields, useInvitationEvents } from "@/hooks/use-invitation-events";
import { useUnsavedWarning } from "@/hooks/use-unsaved-warning";
import { DEFAULT_APPRECIATION } from "@/lib/chaser/appreciation-defaults";
import { clearInvitationDraft, readInvitationDraft, writeInvitationDraft } from "@/lib/chaser/invitation-draft-storage";
import { DEFAULT_DESIGN, resolveInvitationDesign } from "@/lib/mailer/invitation-design";
import { DEFAULT_INVITATION, validateInvitation } from "@/lib/mailer/invitation-template";
import { todayInMailerZone } from "@/lib/mailer/schedule-dates";
import {
  cancelInvitation,
  checkGuestSheet,
  createInvitation,
  getInvitation,
  scheduleInvitation,
  sendTestInvitation,
  updateInvitation,
  type InvitationEmail,
} from "@/services/api/chaser-invitations";
import type { Event } from "@/types/api";
import type { AppreciationContent, GuestSheetCheck, InvitationContent, InvitationDetail } from "@/types/chaser-invitations";
import type { InvitationDesign, InvitationFields, InvitationTextField } from "@/types/mailer";

/** API errors are toasted by apiRequest; anything else (an image upload) is toasted here. */
const toastLocalError = (error: unknown) => {
  if (axios.isAxiosError(error)) return;
  console.error("Invitation request failed:", error);
  toast.error(error instanceof Error ? error.message : "Something went wrong. Try again.");
};

/** The composer for a new invitation (id null) or a saved one. */
export const useInvitationComposer = (invitationId: string | null, initialEventId: number | null) => {
  const router = useRouter();
  const queryClient = useQueryClient();
  const detail = useQuery({
    queryKey: invitationKey(invitationId ?? "new"),
    queryFn: () => getInvitation(invitationId!),
    enabled: Boolean(invitationId),
  });
  const list = useInvitationsQuery();
  const { events } = useInvitationEvents();

  const [invitation, setInvitation] = useState<InvitationFields>(DEFAULT_INVITATION);
  const [appreciation, setAppreciation] = useState<AppreciationContent>(DEFAULT_APPRECIATION);
  const [appreciationDesignOverride, setAppreciationDesignOverride] = useState<InvitationDesign | null>(null);
  const [projectId, setProjectId] = useState<number | null>(null);
  const [eventId, setEventId] = useState<number | null>(null);
  const [sheetUrl, setSheetUrlState] = useState("");
  const [sendOn, setSendOn] = useState(todayInMailerZone());
  const [sheet, setSheet] = useState<GuestSheetCheck | null>(null);
  const [isRestored, setIsRestored] = useState(false);
  const [isEventApplied, setIsEventApplied] = useState(false);
  const heroImage = useInvitationImage();
  const footerImage = useInvitationImage();
  const appreciationImage = useInvitationImage();

  const fillFromSaved = (saved: InvitationDetail) => {
    setInvitation({ ...DEFAULT_INVITATION, ...saved.fields, design: saved.design });
    setAppreciation(saved.appreciation);
    setAppreciationDesignOverride(saved.appreciation_design);
    setProjectId(saved.project.id);
    setEventId(saved.event_id);
    setSheetUrlState(saved.sheet_url);
    setSendOn(saved.send_on);
    if (saved.image_key && saved.image_url) heroImage.setStoredImage(saved.image_key, saved.image_url);
    if (saved.footer_image_key && saved.footer_image_url) footerImage.setStoredImage(saved.footer_image_key, saved.footer_image_url);
    if (saved.appreciation_image_key && saved.appreciation_image_url) {
      appreciationImage.setStoredImage(saved.appreciation_image_key, saved.appreciation_image_url);
    }
  };

  // Saved invitations load from Chaser; a new one from this browser's draft (after mount: no localStorage on the server).
  useEffect(() => {
    if (isRestored) return;
    if (invitationId) {
      if (!detail.data) return;
      fillFromSaved(detail.data);
    } else {
      const draft = readInvitationDraft();
      if (draft) {
        setInvitation(draft.invitation);
        setAppreciation(draft.appreciation);
        setAppreciationDesignOverride(draft.appreciationDesign);
        setProjectId(draft.projectId);
        setEventId(draft.eventId);
        setSheetUrlState(draft.sheetUrl);
        if (draft.sendOn >= todayInMailerZone()) setSendOn(draft.sendOn);
      }
    }
    setIsRestored(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [invitationId, detail.data, isRestored]);

  useEffect(() => {
    if (invitationId || !isRestored) return;
    writeInvitationDraft({ projectId, eventId, sheetUrl, sendOn, invitation, appreciation, appreciationDesign: appreciationDesignOverride });
  }, [invitationId, isRestored, projectId, eventId, sheetUrl, sendOn, invitation, appreciation, appreciationDesignOverride]);

  const contents = JSON.stringify([
    projectId,
    eventId,
    sheetUrl,
    sendOn,
    invitation,
    appreciation,
    appreciationDesignOverride,
    heroImage.image?.previewUrl,
    footerImage.image?.previewUrl,
    appreciationImage.image?.previewUrl,
  ]);
  const [savedContents, setSavedContents] = useState<string | null>(null);

  useEffect(() => {
    if (isRestored) setSavedContents(contents);
    // Only once, as the saved invitation fills the form; saving moves it on from there.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isRestored]);

  // A new invitation is kept in this browser's draft, so only saved ones can lose changes.
  const isEditable = Boolean(invitationId) && detail.data?.status !== "cancelled";
  const hasUnsavedChanges = isEditable && savedContents !== null && contents !== savedContents;
  useUnsavedWarning(hasUnsavedChanges);

  const fillFromEvent = (event: Event) => {
    setEventId(event.id);
    setInvitation((current) => ({ ...current, ...toInvitationEventFields(event) }));
  };

  // "Invite guests" on the schedule page opens this with ?event=<id>.
  useEffect(() => {
    if (invitationId || !isRestored || isEventApplied || !initialEventId) return;
    const event = events.find((candidate) => candidate.id === initialEventId);
    if (!event) return;
    fillFromEvent(event);
    setIsEventApplied(true);
  }, [invitationId, isRestored, isEventApplied, initialEventId, events]);

  const setSheetUrl = (value: string) => {
    setSheetUrlState(value);
    setSheet(null);
  };

  const updateInvitationField = (field: InvitationTextField, value: string) =>
    setInvitation((current) => ({ ...current, [field]: value }));

  const updateAppreciation = (key: keyof AppreciationContent, value: string) =>
    setAppreciation((current) => ({ ...current, [key]: value }));

  const resetAppreciation = () => setAppreciation(DEFAULT_APPRECIATION);

  const design = resolveInvitationDesign(invitation.design);

  const updateDesign = <K extends keyof InvitationDesign>(key: K, value: InvitationDesign[K]) =>
    setInvitation((current) => ({ ...current, design: { ...resolveInvitationDesign(current.design), [key]: value } }));

  const resetDesign = () => setInvitation((current) => ({ ...current, design: DEFAULT_DESIGN }));

  // The appreciation email uses the invitation's design until one of its own is set.
  const appreciationDesign = appreciationDesignOverride ?? design;
  const hasOwnAppreciationDesign = appreciationDesignOverride !== null;

  const updateAppreciationDesign = <K extends keyof InvitationDesign>(key: K, value: InvitationDesign[K]) =>
    setAppreciationDesignOverride((current) => ({ ...(current ?? design), [key]: value }));

  const resetAppreciationDesign = () => setAppreciationDesignOverride(null);

  /** Images reach storage only once the invitation is saved or a test is sent. */
  const toContent = async (): Promise<InvitationContent> => {
    const { design: savedDesign, ...fields } = invitation;
    return {
      fields,
      design: savedDesign ?? null,
      appreciation: { ...appreciation, galleryUrl: appreciation.galleryUrl.trim() },
      appreciation_design: appreciationDesignOverride,
      image_key: (await heroImage.ensureImageUploaded()) ?? null,
      footer_image_key: (await footerImage.ensureImageUploaded()) ?? null,
      appreciation_image_key: (await appreciationImage.ensureImageUploaded()) ?? null,
    };
  };

  const persist = async (sendDate = sendOn) => {
    const input = { ...(await toContent()), campaign_id: projectId!, event_id: eventId, sheet_url: sheetUrl.trim(), send_on: sendDate };
    return invitationId ? updateInvitation(invitationId, input) : createInvitation(input);
  };

  const afterSave = (saved: InvitationDetail) => {
    queryClient.setQueryData(invitationKey(saved.id), saved);
    setSavedContents(contents);
    void queryClient.invalidateQueries({ queryKey: INVITATIONS_KEY });
    if (!invitationId) {
      clearInvitationDraft();
      router.replace(`/chaser/invitations/${saved.id}`);
    }
  };

  const save = useMutation({
    mutationFn: () => persist(),
    onSuccess: (saved) => {
      afterSave(saved);
      toast.success(saved.status === "draft" ? "Draft saved" : "Changes saved. Emails not sent yet use them.");
    },
    onError: toastLocalError,
  });

  const saveAndSchedule = async (sendDate?: string) => {
    const saved = await persist(sendDate);
    try {
      return await scheduleInvitation(saved.id);
    } catch (error) {
      // It's saved even so: move on to its page, where trying again doesn't create another one.
      afterSave(saved);
      void queryClient.invalidateQueries({ queryKey: invitationKey(saved.id) });
      throw error;
    }
  };

  const afterSchedule = (scheduled: InvitationDetail) => {
    afterSave(scheduled);
    void queryClient.invalidateQueries({ queryKey: ["chaser"] });
  };

  const schedule = useMutation({
    mutationFn: () => saveAndSchedule(),
    onSuccess: (scheduled) => {
      afterSchedule(scheduled);
      toast.success(`Scheduled. Invites go out from ${scheduled.send_on}.`);
    },
    onError: toastLocalError,
  });

  const sendNow = useSendNow({
    sheetUrl: sheetUrl.trim(),
    schedule: async () => {
      const today = todayInMailerZone();
      setSendOn(today);
      const scheduled = await saveAndSchedule(today);
      // Sending can take a while; leaving the page meanwhile shouldn't bring this back as a new invitation.
      if (!invitationId) clearInvitationDraft();
      return scheduled;
    },
    onScheduled: afterSchedule,
    onError: toastLocalError,
  });

  const cancel = useMutation({
    mutationFn: () => cancelInvitation(invitationId!),
    onSuccess: (cancelled) => {
      afterSave(cancelled);
      void queryClient.invalidateQueries({ queryKey: ["chaser"] });
      toast.success("Invitation cancelled. Its automations are paused.");
    },
  });

  const sendTest = useMutation({
    mutationFn: async (email: InvitationEmail) => sendTestInvitation(await toContent(), email),
    onSuccess: ({ sent_to }) => toast.success(`Test invitation sent to ${sent_to}`),
    onError: toastLocalError,
  });

  const saved = detail.data ?? null;
  const status = saved?.status ?? "draft";
  const guestSync = useSyncGuests(invitationId);

  const check = useMutation({
    mutationFn: () => checkGuestSheet(sheetUrl.trim()),
    onSuccess: (result) => {
      setSheet(result);
      // Keeps the guest list in step with the count just shown. A link not saved yet isn't what Chaser syncs.
      if (status === "scheduled" && sheetUrl.trim() === saved?.sheet_url) guestSync.sync();
    },
  });

  const invitationError = validateInvitation(invitation);
  const missing = !projectId ? "Pick the project." : !sheetUrl.trim() ? "Add the guest sheet link." : invitationError;
  const isBusy = save.isPending || schedule.isPending || cancel.isPending || sendTest.isPending || sendNow.isSending;

  return {
    saved,
    status,
    isLoading: Boolean(invitationId) && detail.isLoading,
    isMissing: Boolean(invitationId) && detail.isLoadingError,
    projects: list.data?.projects ?? [],
    shareWith: list.data?.share_with ?? "",
    projectId,
    setProjectId,
    sheetUrl,
    setSheetUrl,
    sheet,
    checkSheet: () => check.mutate(),
    isCheckingSheet: check.isPending,
    guestSync,
    sendOn,
    setSendOn,
    invitation,
    updateInvitation: updateInvitationField,
    appreciation,
    updateAppreciation,
    resetAppreciation,
    design,
    updateDesign,
    resetDesign,
    appreciationDesign,
    hasOwnAppreciationDesign,
    updateAppreciationDesign,
    resetAppreciationDesign,
    fillFromEvent,
    invitationError,
    missing,
    image: heroImage.image,
    pickImage: heroImage.pickImage,
    removeImage: heroImage.removeImage,
    footerImage: footerImage.image,
    pickFooterImage: footerImage.pickImage,
    removeFooterImage: footerImage.removeImage,
    appreciationImage: appreciationImage.image,
    pickAppreciationImage: appreciationImage.pickImage,
    removeAppreciationImage: appreciationImage.removeImage,
    isBusy,
    hasUnsavedChanges,
    save: () => save.mutate(),
    isSaving: save.isPending,
    schedule: () => schedule.mutate(),
    isScheduling: schedule.isPending,
    sendNow,
    cancel: () => cancel.mutate(),
    isCancelling: cancel.isPending,
    sendTest: (email: InvitationEmail = "invitation") => sendTest.mutate(email),
    isSendingTest: sendTest.isPending,
  };
};

export type InvitationComposer = ReturnType<typeof useInvitationComposer>;
