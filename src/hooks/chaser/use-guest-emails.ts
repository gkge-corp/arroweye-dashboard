"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useCallback, useState } from "react";
import { toast } from "sonner";
import { invitationKey, useInvitationGuests } from "@/hooks/chaser/use-invitations";
import { todayInMailerZone } from "@/lib/mailer/schedule-dates";
import { sendToGuests } from "@/services/api/chaser-invitations";
import type { GuestEmail, InvitationCounts, InvitationDetail, InvitationGuest, SendToGuestsInput, SendToGuestsResult } from "@/types/chaser-invitations";

// The API takes ten guests per request.
const BATCH_SIZE = 10;

const countGuests = (guests: InvitationGuest[]): InvitationCounts => ({
  guests: guests.length,
  invited: guests.filter((guest) => guest.invited_at).length,
  accepted: guests.filter((guest) => guest.rsvp === "accepted").length,
  declined: guests.filter((guest) => guest.rsvp === "declined").length,
});

const emailCount = (count: number) => `${count} email${count === 1 ? "" : "s"}`;

function toastResult({ sent, skipped, failed }: SendToGuestsResult) {
  if (failed.length) toast.error(`${emailCount(failed.length)} couldn't be sent. Try again in a few minutes.`);
  if (sent.length) toast.success(`Sent ${emailCount(sent.length)}`);
  else if (!failed.length && skipped.length) toast.info("Nothing to send. Those guests already have it.");
}

/** The guest list, and sending invites and reminders to guests by hand. */
export function useGuestEmails(invitation: InvitationDetail) {
  const queryClient = useQueryClient();
  const query = useInvitationGuests(invitation.id);
  const [pending, setPending] = useState<SendToGuestsInput | null>(null);
  const [sentSoFar, setSentSoFar] = useState(0);

  const send = useMutation({
    mutationFn: async ({ guests, ...input }: SendToGuestsInput) => {
      const total: SendToGuestsResult = { sent: [], skipped: [], failed: [] };
      for (let start = 0; start < guests.length; start += BATCH_SIZE) {
        const batch = await sendToGuests(invitation.id, { ...input, guests: guests.slice(start, start + BATCH_SIZE) });
        total.sent.push(...batch.sent);
        total.skipped.push(...batch.skipped);
        total.failed.push(...batch.failed);
        setSentSoFar(total.sent.length);
      }
      return total;
    },
    onSuccess: toastResult,
    // Also after an error: earlier batches may have gone out.
    onSettled: () => {
      setPending(null);
      setSentSoFar(0);
      return queryClient.invalidateQueries({ queryKey: [...invitationKey(invitation.id), "guests"] });
    },
  });

  const ask = useCallback((email: GuestEmail, guests: string[], resend = false) => setPending({ email, guests, resend }), []);

  const guests = query.data ?? [];
  const today = todayInMailerZone();
  const isScheduled = invitation.status === "scheduled";
  const canSend: Record<GuestEmail, boolean> = {
    invitation: isScheduled && invitation.event_date >= today,
    reminder: isScheduled && invitation.event_date > today,
  };

  return {
    guests,
    counts: query.data ? countGuests(query.data) : invitation.counts,
    isLoading: query.isLoading,
    isEmpty: query.data?.length === 0,
    canSend,
    notInvited: guests.filter((guest) => !guest.invited_at && guest.rsvp === "pending").map((guest) => guest.email),
    notReminded: guests.filter((guest) => guest.rsvp === "accepted" && !guest.reminded_at).map((guest) => guest.email),
    pending,
    ask,
    cancel: () => setPending(null),
    confirm: () => pending && send.mutate(pending),
    isSending: send.isPending,
    sentSoFar,
  };
}

export type GuestEmailsState = ReturnType<typeof useGuestEmails>;
