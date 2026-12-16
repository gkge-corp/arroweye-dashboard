"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { invitationKey } from "@/hooks/chaser/use-invitations";
import { syncInvitation } from "@/services/api/chaser-invitations";

/** Reads the guest sheet now, instead of waiting for Chaser's 10-minute sync. */
export function useSyncGuests(invitationId: string | null) {
  const queryClient = useQueryClient();
  const sync = useMutation({
    mutationFn: () => syncInvitation(invitationId!),
    onSuccess: ({ added, invitation }) => {
      queryClient.setQueryData(invitationKey(invitation.id), invitation);
      // A failed sync is shown above the guests, from the invitation just stored.
      if (added === 0) toast.success("The guest list matches the sheet");
      if (added) toast.success(`Added ${added} new guest${added === 1 ? "" : "s"}`);
      return queryClient.invalidateQueries({ queryKey: [...invitationKey(invitation.id), "guests"] });
    },
  });

  return { sync: () => sync.mutate(), isSyncing: sync.isPending };
}

export type GuestSyncState = ReturnType<typeof useSyncGuests>;
