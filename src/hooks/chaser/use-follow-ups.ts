"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { toast } from "sonner";
import { getFollowUps, updateFollowUp } from "@/services/api/chaser";
import type { FollowUp, FollowUpAction, FollowUpList } from "@/types/chaser";

const FOLLOW_UPS_KEY = ["chaser", "follow-ups"];

export type FollowUpFilter = "open" | "resolved" | "all";

const ACTION_MESSAGES: Record<FollowUpAction, string> = {
  pause: "Reminders paused",
  resume: "Reminders resumed",
  resolve: "Reminders resolved",
  reschedule: "Next follow-up moved",
  allow_external: "Emails to this owner allowed",
  block_external: "Emails outside the team stopped",
};

const matchesFilter = (followUp: FollowUp, filter: FollowUpFilter) =>
  filter === "all" || (filter === "resolved" ? followUp.state === "resolved" : followUp.state !== "resolved");

export function useFollowUps() {
  const queryClient = useQueryClient();
  // Owners reply and automations send in the background, so refresh while the page is open.
  const query = useQuery({ queryKey: FOLLOW_UPS_KEY, queryFn: getFollowUps, refetchInterval: 60_000 });
  const [filter, setFilter] = useState<FollowUpFilter>("open");
  const [projectId, setProjectId] = useState("");

  const act = useMutation({
    mutationFn: ({ taskId, action, date }: { taskId: string; action: FollowUpAction; date?: string }) => updateFollowUp(taskId, action, date),
    onSuccess: (updated, { action }) => {
      queryClient.setQueryData<FollowUpList>(FOLLOW_UPS_KEY, (list) =>
        list && {
          ...list,
          follow_ups: list.follow_ups.map((item) => (item.task.task_id === updated.task.task_id ? updated : item)),
        },
      );
      toast.success(ACTION_MESSAGES[action]);
    },
  });

  const all = query.data?.follow_ups ?? [];
  const followUps = all.filter((item) => matchesFilter(item, filter) && (!projectId || String(item.project.id) === projectId));

  return {
    followUps,
    total: all.length,
    projects: query.data?.projects ?? [],
    isLoading: query.isLoading,
    isError: query.isLoadingError,
    filter,
    setFilter,
    projectId,
    setProjectId,
    act: (taskId: string, action: FollowUpAction, date?: string) => act.mutate({ taskId, action, date }),
    busyTaskId: act.isPending ? act.variables.taskId : null,
  };
}

export type FollowUpsState = ReturnType<typeof useFollowUps>;
