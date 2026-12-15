"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { disconnectProjectSheet, getSheets, resolveSyncIssue, syncProjectSheet } from "@/services/api/chaser";
import type { SyncResult } from "@/types/chaser";

const SHEETS_KEY = ["chaser", "sheets"];

export const useSheetsQuery = () => useQuery({ queryKey: SHEETS_KEY, queryFn: getSheets });

const syncMessage = ({ updated, written }: SyncResult) => {
  const parts = [
    updated.length && `${updated.length} task${updated.length === 1 ? "" : "s"} updated from the sheet`,
    written.length && `${written.length} written to the sheet`,
  ].filter(Boolean);
  return parts.length ? parts.join(", ") : "Synced, nothing changed";
};

export function useSheets() {
  const queryClient = useQueryClient();
  const query = useSheetsQuery();
  const refresh = () => queryClient.invalidateQueries({ queryKey: ["chaser"] });

  const sync = useMutation({
    mutationFn: syncProjectSheet,
    onSuccess: (result) => {
      if (result.failed) toast.error("Couldn't finish syncing. The problem is listed under the project.");
      else toast.success(syncMessage(result));
    },
    onSettled: refresh,
  });

  const disconnect = useMutation({
    mutationFn: disconnectProjectSheet,
    onSuccess: () => toast.success("Sheet disconnected. You can connect another one to this project."),
    onSettled: refresh,
  });

  const resolve = useMutation({
    mutationFn: ({ issueId, keep }: { issueId: number; keep?: "sheet" | "chaser" }) => resolveSyncIssue(issueId, keep),
    onSuccess: () => toast.success("Resolved"),
    onSettled: refresh,
  });

  return {
    projects: query.data ?? [],
    isLoading: query.isLoading,
    isError: query.isLoadingError,
    sync: (campaignId: number) => sync.mutate(campaignId),
    syncingId: sync.isPending ? sync.variables : null,
    disconnect: (campaignId: number) => disconnect.mutate(campaignId),
    disconnectingId: disconnect.isPending ? disconnect.variables : null,
    resolve: (issueId: number, keep?: "sheet" | "chaser") => resolve.mutate({ issueId, keep }),
    resolvingId: resolve.isPending ? resolve.variables?.issueId : null,
  };
}

export type SheetsState = ReturnType<typeof useSheets>;
