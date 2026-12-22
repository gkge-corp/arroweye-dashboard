"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useCallback, useState } from "react";
import { toast } from "sonner";
import { invitationKey, useInvitationGuests } from "@/hooks/chaser/use-invitations";
import { notInvitedYet, sendInBatches } from "@/lib/chaser/send-in-batches";
import { todayInMailerZone, toMailerZoneParts } from "@/lib/mailer/schedule-dates";
import type { GuestEmail, InvitationCounts, InvitationDetail, InvitationGuest, SendToGuestsInput, SendToGuestsResult } from "@/types/chaser-invitations";

const countGuests = (guests: InvitationGuest[]): InvitationCounts => ({
  guests: guests.length,
  invited: guests.filter((guest) => guest.invited_at).length,
  accepted: guests.filter((guest) => guest.rsvp === "accepted").length,
  declined: guests.filter((guest) => guest.rsvp === "declined").length,
});

/** Reminders can go out until the event starts; without a start time, all day. */
function eventHasStarted({ event_date, fields }: InvitationDetail) {
  const { date, time } = toMailerZoneParts(new Date().toISOString());
  if (date !== event_date) return date > event_date;
  return Boolean(fields.startTime) && time >= fields.startTime;
}

const emailCount = (count: number) => `${count} email${count === 1 ? "" : "s"}`;

function toastResult({ sent, skipped, failed }: SendToGuestsResult) {
  if (failed.length) toast.error(`${emailCount(failed.length)} couldn't be sent. Try again in a few minutes.`);
  if (sent.length) toast.success(`Sent ${emailCount(sent.length)}`);
  else if (!failed.length && skipped.length) toast.info("Nothing to send. Those guests already have it.");
}

/** The guest list, and sending invites, reminders and thank-yous to guests by hand. */
export function useGuestEmails(invitation: InvitationDetail) {
  const queryClient = useQueryClient();
  const query = useInvitationGuests(invitation.id);
  const [pending, setPending] = useState<SendToGuestsInput | null>(null);
  const [sentSoFar, setSentSoFar] = useState(0);

  const send = useMutation({
    mutationFn: (input: SendToGuestsInput) => sendInBatches(invitation.id, input, setSentSoFar),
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
    reminder: isScheduled && !eventHasStarted(invitation),
    appreciation: isScheduled && eventHasStarted(invitation),
  };

  return {
    guests,
    counts: query.data ? countGuests(query.data) : invitation.counts,
    isLoading: query.isLoading,
    isEmpty: query.data?.length === 0,
    canSend,
    notInvited: notInvitedYet(guests),
    notThanked: guests.filter((guest) => guest.rsvp === "accepted" && !guest.thanked_at).map((guest) => guest.email),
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
