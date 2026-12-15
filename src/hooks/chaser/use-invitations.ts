"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { toast } from "sonner";
import { deleteInvitation, getInvitationGuests, getInvitations } from "@/services/api/chaser-invitations";
import type { InvitationSummary } from "@/types/chaser-invitations";

export const INVITATIONS_KEY = ["chaser", "invitations"];
export const invitationKey = (id: string) => ["chaser", "invitation", id];

export const useInvitationsQuery = () => useQuery({ queryKey: INVITATIONS_KEY, queryFn: getInvitations });

export function useInvitations() {
  const queryClient = useQueryClient();
  const query = useInvitationsQuery();
  const [pendingDelete, setPendingDelete] = useState<InvitationSummary | null>(null);

  const remove = useMutation({
    mutationFn: deleteInvitation,
    onSuccess: () => {
      setPendingDelete(null);
      void queryClient.invalidateQueries({ queryKey: INVITATIONS_KEY });
      toast.success("Draft deleted");
    },
  });

  return {
    invitations: query.data?.invitations ?? [],
    projects: query.data?.projects ?? [],
    isLoading: query.isLoading,
    isError: query.isLoadingError,
    pendingDelete,
    askDelete: setPendingDelete,
    cancelDelete: () => setPendingDelete(null),
    confirmDelete: () => pendingDelete && remove.mutate(pendingDelete.id),
    isDeleting: remove.isPending,
  };
}

export const useInvitationGuests = (id: string) =>
  useQuery({ queryKey: [...invitationKey(id), "guests"], queryFn: () => getInvitationGuests(id) });
