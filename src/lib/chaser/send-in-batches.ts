import { sendToGuests } from "@/services/api/chaser-invitations";
import type { InvitationGuest, SendToGuestsInput, SendToGuestsResult } from "@/types/chaser-invitations";

// The API takes ten guests per request.
const BATCH_SIZE = 10;

export const notInvitedYet = (guests: InvitationGuest[]) =>
  guests.filter((guest) => !guest.invited_at && guest.rsvp === "pending").map((guest) => guest.email);

/** Sends to any number of guests, reporting how many emails have gone out so far. */
export async function sendInBatches(invitationId: string, { guests, ...input }: SendToGuestsInput, onProgress: (sent: number) => void) {
  const total: SendToGuestsResult = { sent: [], skipped: [], failed: [] };
  for (let start = 0; start < guests.length; start += BATCH_SIZE) {
    const batch = await sendToGuests(invitationId, { ...input, guests: guests.slice(start, start + BATCH_SIZE) });
    total.sent.push(...batch.sent);
    total.skipped.push(...batch.skipped);
    total.failed.push(...batch.failed);
    onProgress(total.sent.length);
  }
  return total;
}
