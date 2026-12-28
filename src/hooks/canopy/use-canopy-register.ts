"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  connectCanopyRegister,
  connectCanopySource,
  disconnectCanopyRegister,
  getCanopyRegister,
  resolveCanopyRegisterIssue,
  syncCanopyRegister,
} from "@/services/api/canopy";
import type { CanopyRegisterAfterSync, CanopyRegisterChoice, CanopyRegisterStatus, CanopyRegisterSync } from "@/types/canopy";
import { useCanopyAccess } from "./use-canopy-access";

const REGISTER_KEY = ["canopy", "register"];

/** The register's sync status, for people who manage it; idle for everyone else. */
export function useCanopyRegisterQuery() {
  const { can } = useCanopyAccess();
  return useQuery({ queryKey: REGISTER_KEY, queryFn: getCanopyRegister, enabled: can("register.manage") });
}

function syncMessage({ added, updated, written }: CanopyRegisterSync) {
  const parts = [
    added && `${added} ${added === 1 ? "tenancy" : "tenancies"} added`,
    updated && `${updated} updated from the sheet`,
    written && `${written} written to the sheet`,
  ].filter(Boolean);
  return parts.length ? parts.join(", ") : "Synced, nothing changed";
}

export function useCanopyRegister() {
  const queryClient = useQueryClient();
  const query = useCanopyRegisterQuery();
  const store = (status: CanopyRegisterStatus) => {
    queryClient.setQueryData(REGISTER_KEY, status);
    // Tenancies and reports are built from what was just synced.
    void queryClient.invalidateQueries({ queryKey: ["canopy"], predicate: ({ queryKey }) => queryKey[1] !== "me" && queryKey[1] !== "register" });
  };

  /** Shows the state after a sync, with a toast for what it did or that it failed. */
  const finishSync = ({ sync: outcome, ...status }: CanopyRegisterAfterSync, message = syncMessage(outcome)) => {
    store(status);
    if (outcome.failed) toast.error("Couldn't finish syncing. The problem is shown with the register.");
    else toast.success(message);
  };

  const connect = useMutation({ mutationFn: connectCanopyRegister, onSuccess: (result) => finishSync(result) });
  const connectSource = useMutation({ mutationFn: connectCanopySource, onSuccess: (result) => finishSync(result, "Connected and read") });
  const sync = useMutation({ mutationFn: syncCanopyRegister, onSuccess: (result) => finishSync(result) });
  const resolve = useMutation({ mutationFn: resolveCanopyRegisterIssue, onSuccess: (result) => finishSync(result, "Resolved") });
  const disconnect = useMutation({
    mutationFn: disconnectCanopyRegister,
    onSuccess: (status) => {
      store(status);
      toast.success("Register disconnected. Tenancies stay in Canopy.");
    },
  });

  return {
    status: query.data,
    isError: query.isLoadingError,
    connect: (sheetUrl: string) => connect.mutate(sheetUrl),
    isConnecting: connect.isPending,
    connectSource: (sheetUrl: string, onConnected: () => void) => connectSource.mutate(sheetUrl, { onSuccess: onConnected }),
    isConnectingSource: connectSource.isPending,
    sync: () => sync.mutate(),
    isSyncing: sync.isPending,
    disconnect: () => disconnect.mutate(),
    isDisconnecting: disconnect.isPending,
    resolve: (issueId: number, keep: CanopyRegisterChoice) => resolve.mutate({ issueId, keep }),
    resolving: resolve.isPending ? resolve.variables : null,
    // Each of these ends in a sync, so only one runs at a time.
    isBusy: sync.isPending || connectSource.isPending || disconnect.isPending || resolve.isPending,
  };
}

export type CanopyRegisterState = ReturnType<typeof useCanopyRegister>;
