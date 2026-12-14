"use client";

import Link from "next/link";
import { useInvitationGuests } from "@/hooks/chaser/use-invitations";
import { cn } from "@/lib/utils";
import type { GuestRsvp, InvitationDetail } from "@/types/chaser-invitations";
import { cardClassName } from "../../_components/field-classes";

const RSVP_STYLES: Record<GuestRsvp, { label: string; className: string }> = {
  pending: { label: "No reply", className: "text-zinc-500" },
  accepted: { label: "Accepted", className: "text-emerald-700 dark:text-emerald-400" },
  declined: { label: "Declined", className: "text-red-600 dark:text-red-400" },
};

/** The guests Chaser took from the sheet, and the automations sending to them. */
export function InvitationGuests({ invitation }: { invitation: InvitationDetail }) {
  const guests = useInvitationGuests(invitation.id);
  const { counts } = invitation;

  return (
    <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_18rem]">
      <section className={cardClassName}>
        <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="text-[15px] font-semibold">Guests</h2>
          <p className="text-[12px] text-zinc-500">
            {counts.guests} on the sheet · {counts.invited} invited · {counts.accepted} accepted · {counts.declined} declined
          </p>
        </div>
        {invitation.last_sync_error && (
          <p className="mb-3 rounded-lg bg-amber-50 px-3 py-2 text-[13px] text-amber-800 dark:bg-amber-950 dark:text-amber-200">
            {invitation.last_sync_error}
          </p>
        )}
        {guests.isLoading && <p className="text-[13px] text-zinc-500">Loading guests…</p>}
        {guests.data?.length === 0 && (
          <p className="text-[13px] text-zinc-500">No guests yet. Chaser reads the sheet every 10 minutes once the invitation is scheduled.</p>
        )}
        {!!guests.data?.length && (
          <ul className="max-h-96 divide-y divide-zinc-100 overflow-y-auto text-[13px] dark:divide-zinc-800">
            {guests.data.map((guest) => (
              <li key={guest.email} className="flex items-center justify-between gap-3 py-2">
                <span className="min-w-0 truncate">{guest.email}</span>
                <span className="flex shrink-0 gap-3">
                  <span className="text-zinc-400">{guest.invited_at ? "Invited" : "Not invited yet"}</span>
                  <span className={cn("w-16 text-right font-medium", RSVP_STYLES[guest.rsvp].className)}>{RSVP_STYLES[guest.rsvp].label}</span>
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>
      <section className={cardClassName}>
        <h2 className="mb-1 text-[15px] font-semibold">Automations</h2>
        <p className="mb-3 text-[12px] text-zinc-500">What Chaser sends to these guests. Edit them like any automation.</p>
        <ul className="space-y-1.5 text-[13px]">
          {invitation.flows.map((flow) => (
            <li key={flow.id}>
              <Link href={`/chaser/automations/${flow.id}`} className="flex justify-between gap-2 hover:underline">
                <span className="truncate">{flow.name}</span>
                <span className="shrink-0 text-zinc-400">{flow.status === "published" ? "On" : flow.status === "paused" ? "Paused" : "Draft"}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
