"use client";

import {
  columnFilteringFeature,
  createColumnHelper,
  createFilteredRowModel,
  createPaginatedRowModel,
  createSortedRowModel,
  filterFn_includesString,
  rowPaginationFeature,
  rowSortingFeature,
  sortFn_text,
  tableFeatures,
} from "@tanstack/react-table";
import { ArrowDown, ArrowUp, ArrowUpDown } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { GuestRsvp, InvitationGuest } from "@/types/chaser-invitations";
import { GuestSendMenu, type GuestSendOptions } from "./guest-send-menu";

export const guestTableFeatures = tableFeatures({
  columnFilteringFeature,
  rowPaginationFeature,
  rowSortingFeature,
  filteredRowModel: createFilteredRowModel(),
  paginatedRowModel: createPaginatedRowModel(),
  sortedRowModel: createSortedRowModel(),
  filterFns: { includesString: filterFn_includesString },
  sortFns: { text: sortFn_text },
});

const columnHelper = createColumnHelper<typeof guestTableFeatures, InvitationGuest>();

export const RSVP_LABELS: Record<GuestRsvp, string> = { pending: "No reply", accepted: "Accepted", declined: "Declined" };

const RSVP_STYLES: Record<GuestRsvp, string> = {
  pending: "bg-zinc-100 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-400",
  accepted: "bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300",
  declined: "bg-red-50 text-red-700 dark:bg-red-500/15 dark:text-red-300",
};

const onDay = (iso: string) => new Date(iso).toLocaleDateString(undefined, { day: "numeric", month: "short" });

interface SortableColumn {
  getIsSorted: () => false | "asc" | "desc";
  toggleSorting: (desc?: boolean) => void;
}

function SortButton({ column, label }: { column: SortableColumn; label: string }) {
  const sorted = column.getIsSorted();
  const Icon = sorted === "asc" ? ArrowUp : sorted === "desc" ? ArrowDown : ArrowUpDown;
  return (
    <Button variant="ghost" size="sm" className="-ml-2" onClick={() => column.toggleSorting(sorted === "asc")}>
      {label}
      <Icon />
    </Button>
  );
}

function SentOn({ at, missing }: { at: string | null; missing: string }) {
  return at ? <span className="text-foreground">Sent {onDay(at)}</span> : <span className="text-muted-foreground">{missing}</span>;
}

function ReminderCell({ guest }: { guest: InvitationGuest }) {
  // Only guests who accepted get reminders.
  if (guest.rsvp !== "accepted") return <span className="text-muted-foreground">–</span>;
  if (guest.reminder_failed) return <span className="font-medium text-destructive">Failed</span>;
  return <SentOn at={guest.reminded_at} missing="Not sent yet" />;
}

function ThankYouCell({ guest }: { guest: InvitationGuest }) {
  // Only guests who accepted get thank-yous.
  if (guest.rsvp !== "accepted") return <span className="text-muted-foreground">–</span>;
  return <SentOn at={guest.thanked_at} missing="Not sent yet" />;
}

export const guestColumns = (send: GuestSendOptions) =>
  columnHelper.columns([
    columnHelper.accessor("email", {
      header: ({ column }) => <SortButton column={column} label="Guest" />,
      cell: ({ row }) => (
        <span className="block truncate font-medium" title={row.original.email}>
          {row.original.email}
        </span>
      ),
      filterFn: "includesString",
      sortFn: "text",
    }),
    columnHelper.accessor("rsvp", {
      header: ({ column }) => <SortButton column={column} label="Reply" />,
      cell: ({ row }) => <Badge className={RSVP_STYLES[row.original.rsvp]}>{RSVP_LABELS[row.original.rsvp]}</Badge>,
      filterFn: "includesString",
      sortFn: "text",
    }),
    columnHelper.display({
      id: "invitation",
      header: "Invitation",
      cell: ({ row }) => <SentOn at={row.original.invited_at} missing="Not sent yet" />,
    }),
    columnHelper.display({
      id: "reminder",
      header: "Reminder",
      cell: ({ row }) => <ReminderCell guest={row.original} />,
    }),
    columnHelper.display({
      id: "thankYou",
      header: "Thank-you",
      cell: ({ row }) => <ThankYouCell guest={row.original} />,
    }),
    columnHelper.display({
      id: "actions",
      header: () => <span className="sr-only">Actions</span>,
      cell: ({ row }) => (
        <div className="flex h-6 justify-end">
          <GuestSendMenu guest={row.original} {...send} />
        </div>
      ),
    }),
  ]);
