"use client";

import { Mail, Trash2 } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useInvitations } from "@/hooks/chaser/use-invitations";
import { formatInvitationDate } from "@/lib/mailer/invitation-template";
import type { InvitationSummary } from "@/types/chaser-invitations";
import { AutomationsListSkeleton } from "../../_components/chaser-skeletons";
import { InvitationStatusBadge } from "./invitation-status-badge";

function InvitationCard({ invitation, onDelete }: { invitation: InvitationSummary; onDelete: () => void }) {
  const { counts } = invitation;
  return (
    <li className="relative rounded-xl border border-zinc-200 bg-white p-4 transition-colors hover:border-zinc-300 dark:border-zinc-800 dark:bg-zinc-900 dark:hover:border-zinc-700">
      <Link href={`/chaser/invitations/${invitation.id}`} className="absolute inset-0 rounded-xl" aria-label={`Open ${invitation.title}`} />
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="truncate text-[15px] font-medium">{invitation.title || "Untitled invitation"}</p>
          <p className="mt-0.5 truncate text-[12px] text-zinc-500">
            {formatInvitationDate(invitation.event_date)} · {invitation.project.title}
          </p>
        </div>
        <InvitationStatusBadge status={invitation.status} />
      </div>
      <p className="mt-3 text-[13px] text-zinc-600 dark:text-zinc-300">
        {invitation.status === "draft"
          ? `Starts sending ${formatInvitationDate(invitation.send_on)} once scheduled`
          : `${counts.invited} of ${counts.guests} invited · ${counts.accepted} accepted · ${counts.declined} declined`}
      </p>
      {invitation.last_sync_error && <p className="mt-2 text-[12px] text-amber-700 dark:text-amber-400">{invitation.last_sync_error}</p>}
      {invitation.status === "draft" && (
        <button
          type="button"
          aria-label="Delete draft"
          onClick={onDelete}
          className="relative mt-2 inline-flex items-center gap-1 text-[12px] text-zinc-500 hover:text-red-600"
        >
          <Trash2 className="size-3.5" />
          Delete
        </button>
      )}
    </li>
  );
}

export function InvitationsList() {
  const list = useInvitations();

  if (list.isLoading) return <AutomationsListSkeleton />;
  if (list.isError) return <p className="text-[14px] text-zinc-500">Invitations could not be loaded.</p>;

  const newButton = (
    <Button asChild size="lg" className="h-10 px-4">
      <Link href="/chaser/invitations/new">New invitation</Link>
    </Button>
  );

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="text-[16px] font-semibold">Invitations</h2>
          <p className="text-[13px] text-zinc-500">
            Event invites sent to a guest sheet. Chaser invites new rows, records RSVPs, thanks guests who accept and reminds them before
            the event.
          </p>
        </div>
        {list.invitations.length > 0 && newButton}
      </div>

      {list.invitations.length === 0 ? (
        <div className="flex flex-col items-center gap-3 rounded-xl border border-dashed border-zinc-300 px-6 py-14 text-center dark:border-zinc-700">
          <span className="flex size-11 items-center justify-center rounded-xl bg-zinc-100 text-zinc-500 dark:bg-zinc-800">
            <Mail className="size-5" />
          </span>
          <div>
            <p className="text-[15px] font-medium">No invitations yet</p>
            <p className="mt-1 max-w-sm text-[13px] text-zinc-500">Pick an event, paste the guest sheet and schedule it.</p>
          </div>
          {newButton}
        </div>
      ) : (
        <ul className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
          {list.invitations.map((invitation) => (
            <InvitationCard key={invitation.id} invitation={invitation} onDelete={() => list.askDelete(invitation)} />
          ))}
        </ul>
      )}

      <Dialog open={!!list.pendingDelete} onOpenChange={(open) => !open && list.cancelDelete()}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Delete this draft?</DialogTitle>
            <DialogDescription>&ldquo;{list.pendingDelete?.title}&rdquo; was never sent. This can&apos;t be undone.</DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={list.cancelDelete}>
              Keep it
            </Button>
            <Button type="button" variant="destructive" disabled={list.isDeleting} onClick={list.confirmDelete}>
              Delete draft
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
