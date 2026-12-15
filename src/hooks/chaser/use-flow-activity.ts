"use client";

import { useMutation, useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { getFlowRuns, testFlow } from "@/services/api/chaser-flows";
import type { GuestRsvp } from "@/types/chaser-invitations";

export type ActivityPanel = "test" | "runs";

const GUEST_REPLIES: Record<GuestRsvp, string> = { pending: "no reply", accepted: "accepted", declined: "declined" };

/** Test runs of the draft and the history of real runs, shown beside the editor. */
export function useFlowActivity(flowId: string, isForGuests: boolean, saveNow: () => Promise<void>) {
  const [panel, setPanel] = useState<ActivityPanel | null>(null);
  // The task, or for event automations the guest, the test runs with.
  const [subject, setSubject] = useState<string | undefined>();

  const runs = useQuery({
    queryKey: ["chaser", "flow-runs", flowId],
    queryFn: () => getFlowRuns(flowId),
    enabled: panel === "runs",
    // Runs move on in the background (waits end, the cron picks up tasks), so refresh while the panel is open.
    refetchInterval: 15_000,
  });

  const test = useMutation({
    mutationFn: async (testWith?: string) => {
      await saveNow();
      return testFlow(flowId, isForGuests ? { guest_email: testWith } : { task_id: testWith });
    },
    onSuccess: (result) => setSubject(result.guest?.email ?? result.task?.task_id),
  });

  const open = (next: ActivityPanel) => {
    setPanel(next);
    if (next === "test") test.mutate(subject);
  };

  return {
    flowId,
    panel,
    open,
    close: () => setPanel(null),
    testResult: test.data,
    testError: test.error,
    isTesting: test.isPending,
    subject,
    subjects: isForGuests
      ? (test.data?.guests ?? []).map((guest) => ({ value: guest.email, label: `${guest.email} · ${GUEST_REPLIES[guest.rsvp]}` }))
      : (test.data?.tasks ?? []).map((task) => ({ value: task.task_id, label: `${task.task_id} · ${task.title}` })),
    isForGuests,
    testWith: (next: string) => {
      setSubject(next);
      test.mutate(next);
    },
    retest: () => test.mutate(subject),
    runs: runs.data ?? [],
    isLoadingRuns: runs.isLoading,
    isRunsError: runs.isLoadingError,
  };
}

export type FlowActivityState = ReturnType<typeof useFlowActivity>;
