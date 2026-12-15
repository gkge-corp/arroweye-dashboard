"use client";

import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { previewEmail } from "@/services/api/chaser-flows";

/** The owner email a step would send, rendered for one open task. Only fetched while the preview is open. */
export function useEmailPreview(flowId: string, template: string, initialTaskId?: string) {
  const [open, setOpen] = useState(false);
  const [taskId, setTaskId] = useState(initialTaskId);

  const preview = useQuery({
    queryKey: ["chaser", "email-preview", flowId, template, taskId],
    queryFn: () => previewEmail(flowId, { template, task_id: taskId }),
    enabled: open,
  });

  return {
    open,
    setOpen,
    taskId: taskId ?? preview.data?.task.task_id,
    setTaskId,
    preview: preview.data,
    isLoading: preview.isLoading,
    isError: preview.isLoadingError,
  };
}
