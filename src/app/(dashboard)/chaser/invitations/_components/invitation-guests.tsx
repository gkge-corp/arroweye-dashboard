"use client";

import { formatDistanceToNow } from "date-fns";
import { RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useGuestEmails } from "@/hooks/chaser/use-guest-emails";
import type { GuestSyncState } from "@/hooks/chaser/use-sync-guests";
import { cn } from "@/lib/utils";
import type { InvitationDetail } from "@/types/chaser-invitations";
import { cardClassName } from "../../_components/field-classes";
import { GuestsTable } from "./guests-table";
import { InvitationAutomations } from "./invitation-automations";
import { SendToGuestsDialog } from "./send-to-guests-dialog";

/** The guests Chaser took from the sheet, and the automations sending to them. */
export function InvitationGuests({ invitation, guestSync }: { invitation: InvitationDetail; guestSync: GuestSyncState }) {
  const emails = useGuestEmails(invitation);
  const { guests, counts, notInvited, notReminded, canSend } = emails;

  return (
    <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-[minmax(0,1fr)_20rem]">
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
              {invitation.last_synced_at && (
                <span className="text-[12px] text-zinc-500">
                  Synced {formatDistanceToNow(new Date(invitation.last_synced_at), { addSuffix: true })}
                </span>
              )}
              <Button variant="outline" size="lg" disabled={guestSync.isSyncing} onClick={guestSync.sync}>
                <RefreshCw className={cn(guestSync.isSyncing && "animate-spin")} />
                {guestSync.isSyncing ? "Syncing…" : "Sync now"}
              </Button>
            </div>
          )}
        </div>
        {invitation.last_sync_error && (
          <p className="mb-3 rounded-lg bg-amber-50 px-3 py-2 text-[13px] text-amber-800 dark:bg-amber-950 dark:text-amber-200">
            {invitation.last_sync_error}
          </p>
        )}
        {emails.isLoading && <p className="text-[13px] text-zinc-500">Loading guests…</p>}
        {emails.isEmpty && (
          <p className="text-[13px] text-zinc-500">No guests yet. Chaser reads the sheet every 10 minutes once the invitation is scheduled.</p>
        )}
        {guests.length > 0 && (
          <GuestsTable guests={guests} canInvite={canSend.invitation} canRemind={canSend.reminder} onSend={emails.ask}>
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
          </GuestsTable>
        )}
      </section>
      <InvitationAutomations invitation={invitation} />
      <SendToGuestsDialog emails={emails} />
    </div>
  );
}
