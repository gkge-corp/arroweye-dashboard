"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { toast } from "sonner";
import { getAttention, snoozeAttention, updateFollowUp } from "@/services/api/chaser";
import type { AttentionItem, FollowUpAction } from "@/types/chaser";

const ATTENTION_KEY = ["chaser", "attention"];

// Replies, sheet syncs and automation runs change this without the page doing anything, so it polls while visible.
export const useAttentionQuery = () => useQuery({ queryKey: ATTENTION_KEY, queryFn: getAttention, refetchInterval: 60_000 });

const ACTION_MESSAGES: Partial<Record<FollowUpAction, string>> = {
  pause: "Reminders paused",
  resolve: "Reminders resolved",
  reschedule: "Next follow-up set",
  allow_external: "Emails to this owner allowed",
};

export function useAttention() {
  const queryClient = useQueryClient();
  const query = useAttentionQuery();
  const [projectId, setProjectId] = useState("");
  const refresh = () => queryClient.invalidateQueries({ queryKey: ["chaser"] });

  const act = useMutation({
    mutationFn: ({ item, action, date }: { item: AttentionItem; action: FollowUpAction; date?: string }) =>
      updateFollowUp(item.task!.task_id, action, date),
    onSuccess: (_result, { action }) => toast.success(ACTION_MESSAGES[action] ?? "Updated"),
    onSettled: refresh,
  });

  const snooze = useMutation({
    mutationFn: ({ item, days }: { item: AttentionItem; days: number }) => snoozeAttention(item, days),
    onSuccess: (_result, { days }) => toast.success(`Snoozed for ${days === 7 ? "a week" : `${days} day${days === 1 ? "" : "s"}`}`),
    onSettled: refresh,
  });

  const all = query.data?.items ?? [];
  const projects = [...new Map(all.map((item) => [item.project.id, item.project])).values()];
  const items = projectId ? all.filter((item) => String(item.project.id) === projectId) : all;
  const busyKey = act.isPending ? act.variables.item.key : snooze.isPending ? snooze.variables.item.key : null;

  return {
    items,
    total: all.length,
    projects,
    isLoading: query.isLoading,
    isError: query.isLoadingError,
    projectId,
    setProjectId,
    act: (item: AttentionItem, action: FollowUpAction, date?: string) => act.mutate({ item, action, date }),
    snooze: (item: AttentionItem, days: number) => snooze.mutate({ item, days }),
    busyKey,
  };
}

export type AttentionState = ReturnType<typeof useAttention>;
