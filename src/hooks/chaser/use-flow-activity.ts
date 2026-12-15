"use client";

import { useMutation, useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { getFlowRuns, testFlow } from "@/services/api/chaser-flows";

export type ActivityPanel = "test" | "runs";

/** Test runs of the draft and the history of real runs, shown beside the editor. */
export function useFlowActivity(flowId: string, saveNow: () => Promise<void>) {
  const [panel, setPanel] = useState<ActivityPanel | null>(null);
  const [taskId, setTaskId] = useState<string | undefined>();

  const runs = useQuery({
    queryKey: ["chaser", "flow-runs", flowId],
    queryFn: () => getFlowRuns(flowId),
    enabled: panel === "runs",
    // Runs move on in the background (waits end, the cron picks up tasks), so refresh while the panel is open.
    refetchInterval: 15_000,
  });

  const test = useMutation({
    mutationFn: async (forTask?: string) => {
      await saveNow();
      return testFlow(flowId, forTask);
    },
    onSuccess: (result) => setTaskId(result.task?.task_id),
  });

  const open = (next: ActivityPanel) => {
    setPanel(next);
    if (next === "test") test.mutate(taskId);
  };

  return {
    flowId,
    panel,
    open,
    close: () => setPanel(null),
    testResult: test.data,
    testError: test.error,
    isTesting: test.isPending,
    taskId,
    testWithTask: (next: string) => {
      setTaskId(next);
      test.mutate(next);
    },
    retest: () => test.mutate(taskId),
    runs: runs.data ?? [],
    isLoadingRuns: runs.isLoading,
    isRunsError: runs.isError,
  };
}

export type FlowActivityState = ReturnType<typeof useFlowActivity>;
