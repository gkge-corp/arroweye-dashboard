"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { addCanopyMember, getCanopyMembers, removeCanopyMember, updateCanopyMemberRole } from "@/services/api/canopy";
import { CANOPY_ROLE_LABELS, type CanopyRole } from "@/types/canopy";

const MEMBERS_KEY = ["canopy", "members"];

export function useCanopyMembers() {
  const queryClient = useQueryClient();
  const query = useQuery({ queryKey: MEMBERS_KEY, queryFn: getCanopyMembers });
  // Everything under "canopy", since changing your own role changes what you can open.
  const refresh = () => queryClient.invalidateQueries({ queryKey: ["canopy"] });

  const add = useMutation({
    mutationFn: addCanopyMember,
    onSuccess: (_result, { email, role }) => {
      toast.success(`Added ${email} as ${CANOPY_ROLE_LABELS[role]}`);
      return refresh();
    },
  });
  const changeRole = useMutation({
    mutationFn: updateCanopyMemberRole,
    onSuccess: (_result, { role }) => {
      toast.success(`Role changed to ${CANOPY_ROLE_LABELS[role]}`);
      return refresh();
    },
  });
  const remove = useMutation({
    mutationFn: removeCanopyMember,
    onSuccess: () => {
      toast.success("Access removed");
      return refresh();
    },
  });

  const members = query.data?.members ?? [];
  const admins = members.filter((member) => member.role === "admin");

  return {
    members: members.map((member) => ({
      ...member,
      /** The role being saved, until the save finishes. */
      savingRole: changeRole.isPending && changeRole.variables.userId === member.user_id ? changeRole.variables.role : null,
      isRemoving: remove.isPending && remove.variables === member.user_id,
      isOnlyAdmin: member.role === "admin" && admins.length === 1,
    })),
    isLoading: query.isLoading,
    isError: query.isLoadingError,
    isBusy: changeRole.isPending || remove.isPending,
    add: add.mutate,
    isAdding: add.isPending,
    changeRole: (userId: string, role: CanopyRole) => changeRole.mutate({ userId, role }),
    remove: (userId: string) => remove.mutate(userId),
  };
}

export type CanopyMembersState = ReturnType<typeof useCanopyMembers>;
