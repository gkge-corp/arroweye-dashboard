"use client";

import { useMutation } from "@tanstack/react-query";
import { useState } from "react";
import { toast } from "sonner";
import { notInvitedYet, sendInBatches } from "@/lib/chaser/send-in-batches";
import { checkGuestSheet, getInvitationGuests } from "@/services/api/chaser-invitations";
import type { InvitationDetail } from "@/types/chaser-invitations";

interface SendNowOptions {
  sheetUrl: string;
  /** Saves the invitation and schedules it from today. */
  schedule: () => Promise<InvitationDetail>;
  onScheduled: (invitation: InvitationDetail) => void;
  onError: (error: unknown) => void;
}

/** Once it's scheduled, the automation invites anyone this didn't reach, so a failure here isn't final. */
async function inviteEveryone(invitationId: string, onProgress: (sent: number) => void) {
  try {
    const guests = notInvitedYet(await getInvitationGuests(invitationId));
    const { sent, failed } = await sendInBatches(invitationId, { email: "invitation", guests, resend: false }, onProgress);
    return { sentCount: sent.length, isComplete: guests.length > 0 && failed.length === 0 };
  } catch (error) {
    console.error("Sending invitations failed:", error);
    return { sentCount: null, isComplete: false };
  }
}

/** Sends a draft to everyone on its sheet straight away, after showing how many guests that is. */
export function useSendNow({ sheetUrl, schedule, onScheduled, onError }: SendNowOptions) {
  const [isOpen, setIsOpen] = useState(false);
  const [sentSoFar, setSentSoFar] = useState(0);

  const check = useMutation({ mutationFn: () => checkGuestSheet(sheetUrl), onError: () => setIsOpen(false) });

  const send = useMutation({
    mutationFn: async () => {
      const invitation = await schedule();
      return { invitation, ...(await inviteEveryone(invitation.id, setSentSoFar)) };
    },
    onSuccess: ({ invitation, sentCount, isComplete }) => {
      onScheduled(invitation);
      if (isComplete) toast.success(`Sent ${sentCount} invitation${sentCount === 1 ? "" : "s"}`);
      else toast.info("The invitation is on. Guests not reached yet are invited automatically in the next few minutes.");
    },
    onError,
    onSettled: () => {
      setIsOpen(false);
      setSentSoFar(0);
    },
  });

  return {
    isOpen,
    ask: () => {
      setIsOpen(true);
      check.mutate();
    },
    close: () => setIsOpen(false),
    confirm: () => send.mutate(),
    guestCount: check.data && !check.isPending ? check.data.guest_count - check.data.already_invited : null,
    isSending: send.isPending,
    sentSoFar,
  };
}

export type SendNowState = ReturnType<typeof useSendNow>;
