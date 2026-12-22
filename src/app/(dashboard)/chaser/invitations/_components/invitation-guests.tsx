"use client";

import { formatDistanceToNow } from "date-fns";
import { ExternalLink, RefreshCw, TriangleAlert } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useGuestEmails } from "@/hooks/chaser/use-guest-emails";
import type { GuestSyncState } from "@/hooks/chaser/use-sync-guests";
import { cn } from "@/lib/utils";
import type { InvitationDetail } from "@/types/chaser-invitations";
import { cardClassName } from "../../_components/field-classes";
import { GuestsTable } from "./guests-table";
import { SendToGuestsDialog } from "./send-to-guests-dialog";

/** The guests Chaser took from the sheet, and sending to them by hand. */
export function InvitationGuests({ invitation, guestSync }: { invitation: InvitationDetail; guestSync: GuestSyncState }) {
  const emails = useGuestEmails(invitation);
  const { guests, counts, notInvited, notReminded, notThanked, canSend } = emails;
  const syncError = invitation.last_sync_error;
  const syncedAgo = invitation.last_synced_at && formatDistanceToNow(new Date(invitation.last_synced_at), { addSuffix: true });

  return (
    <section className={cardClassName}>
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-[15px] font-semibold">Guests</h2>
          <p className="text-[12px] text-zinc-500">
            {counts.guests} guests · {counts.invited} invited · {counts.accepted} accepted · {counts.declined} declined
          </p>
        </div>
        {invitation.status === "scheduled" && (
          <div className="flex items-center gap-2">
            {syncedAgo && !syncError && <span className="text-[12px] text-zinc-500">Synced {syncedAgo}</span>}
            <Button asChild variant="ghost" size="lg">
              <a href={invitation.sheet_url} target="_blank" rel="noreferrer">
                <ExternalLink />
                Open sheet
              </a>
            </Button>
            <Button variant="outline" size="lg" disabled={guestSync.isSyncing} onClick={guestSync.sync}>
              <RefreshCw className={cn(guestSync.isSyncing && "animate-spin")} />
              {guestSync.isSyncing ? "Syncing…" : "Sync now"}
            </Button>
          </div>
        )}
      </div>
      {syncError && (
        <p role="status" className="mb-3 flex gap-1.5 text-[12px] text-amber-700 dark:text-amber-400">
          <TriangleAlert className="mt-0.5 size-3.5 shrink-0" />
          <span>
            {syncError}
            {syncedAgo && ` This list is from ${syncedAgo}.`}
          </span>
        </p>
      )}
      {emails.isLoading && <p className="text-[13px] text-zinc-500">Loading guests…</p>}
      {emails.isEmpty && (
        <p className="text-[13px] text-zinc-500">No guests yet. Chaser reads the sheet every 10 minutes once the invitation is scheduled.</p>
      )}
      {guests.length > 0 && (
        <GuestsTable
          guests={guests}
          canInvite={canSend.invitation}
          canRemind={canSend.reminder}
          canThank={canSend.appreciation}
          onSend={emails.ask}
        >
          {canSend.invitation && notInvited.length > 0 && (
            <Button variant="outline" size="lg" onClick={() => emails.ask("invitation", notInvited)}>
              Invite {notInvited.length} not invited yet
            </Button>
          )}
          {canSend.reminder && notReminded.length > 0 && (
            <Button variant="outline" size="lg" onClick={() => emails.ask("reminder", notReminded)}>
              Remind {notReminded.length} not reminded yet
            </Button>
          )}
          {canSend.appreciation && notThanked.length > 0 && (
            <Button variant="outline" size="lg" onClick={() => emails.ask("appreciation", notThanked)}>
              Thank {notThanked.length} not thanked yet
            </Button>
          )}
        </GuestsTable>
      )}
      <SendToGuestsDialog emails={emails} />
    </section>
  );
}
