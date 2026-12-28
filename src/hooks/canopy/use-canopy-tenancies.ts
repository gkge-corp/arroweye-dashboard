"use client";

import { useIsMutating, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useRef } from "react";
import { toast } from "sonner";
import { addCanopyTenancy, editCanopyTenancy, getCanopyTenancies, syncCanopyTenancies } from "@/services/api/canopy";
import type { CanopyNewTenancy, CanopyTenancy, CanopyTenancyFields, CanopyTenancyList } from "@/types/canopy";
import { useCanopyAccess } from "./use-canopy-access";

const TENANCIES_KEY = ["canopy", "tenancies"];
const SAVE_KEY = ["canopy", "tenancies", "save"];
// Long enough to gather a run of edits into one sync.
const SYNC_DELAY_MS = 2_000;

export interface TenancySaveState {
  kind: "busy" | "done" | "warning";
  text: string;
}

export function useCanopyTenanciesQuery() {
  const { can } = useCanopyAccess();
  return useQuery({ queryKey: TENANCIES_KEY, queryFn: getCanopyTenancies, enabled: can("tenancies.view") });
}

const withChanges = (list: CanopyTenancyList | undefined, id: number, changes: Partial<CanopyTenancyFields>) =>
  list && { ...list, tenancies: list.tenancies.map((tenancy) => (tenancy.id === id ? { ...tenancy, ...changes } : tenancy)) };

export function useCanopyTenancies() {
  const queryClient = useQueryClient();
  const query = useCanopyTenanciesQuery();
  const { can } = useCanopyAccess();
  const isSaving = useIsMutating({ mutationKey: SAVE_KEY }) > 0;
  const syncTimer = useRef<ReturnType<typeof setTimeout>>(undefined);

  const sync = useMutation({
    mutationFn: syncCanopyTenancies,
    onSettled: () => queryClient.invalidateQueries({ queryKey: ["canopy"], predicate: ({ queryKey }) => queryKey[1] !== "me" }),
  });

  /** After the last of a run of saves: reloads the table, then carries the edits to the sheet. */
  const finishSaving = () => {
    if (queryClient.isMutating({ mutationKey: SAVE_KEY }) > 1) return;
    void queryClient.invalidateQueries({ queryKey: TENANCIES_KEY });
    clearTimeout(syncTimer.current);
    // Not cancelled on leaving the page, so the last edit still reaches the sheet.
    if (query.data?.is_register_connected) syncTimer.current = setTimeout(sync.mutate, SYNC_DELAY_MS);
  };

  const edit = useMutation({
    mutationKey: SAVE_KEY,
    mutationFn: editCanopyTenancy,
    // Shown at once; put back if saving fails (the API layer shows why).
    onMutate: async ({ id, changes }) => {
      await queryClient.cancelQueries({ queryKey: TENANCIES_KEY });
      const list = queryClient.getQueryData<CanopyTenancyList>(TENANCIES_KEY);
      const before = list?.tenancies.find((tenancy) => tenancy.id === id);
      queryClient.setQueryData<CanopyTenancyList>(TENANCIES_KEY, (current) => withChanges(current, id, changes));
      return Object.fromEntries(Object.keys(changes).map((field) => [field, before?.[field as keyof CanopyTenancy]])) as Partial<CanopyTenancyFields>;
    },
    onError: (_error, { id }, before) => {
      if (before) queryClient.setQueryData<CanopyTenancyList>(TENANCIES_KEY, (current) => withChanges(current, id, before));
    },
    onSettled: finishSaving,
  });

  const add = useMutation({
    mutationKey: SAVE_KEY,
    mutationFn: addCanopyTenancy,
    onSuccess: ({ tenant, unit }) => toast.success(`Added ${tenant ?? unit ?? "the unit"}`),
    onSettled: finishSaving,
  });

  const saveState = (): TenancySaveState | null => {
    if (isSaving) return { kind: "busy", text: "Saving…" };
    if (!query.data?.is_register_connected) return null;
    if (sync.isPending) return { kind: "busy", text: "Updating the sheet…" };
    if (sync.isError || sync.data?.failed) return { kind: "warning", text: "Saved here. The sheet couldn't be updated yet; Canopy keeps trying." };
    return sync.isSuccess ? { kind: "done", text: "Saved, and the sheet is up to date" } : null;
  };

  return {
    list: query.data,
    isError: query.isLoadingError,
    canEdit: can("tenancies.edit"),
    saveState: saveState(),
    edit: (id: number, changes: Partial<CanopyTenancyFields>) => edit.mutate({ id, changes }),
    add: (tenancy: CanopyNewTenancy, onAdded: () => void) => add.mutate(tenancy, { onSuccess: onAdded }),
    isAdding: add.isPending,
  };
}
