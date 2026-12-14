"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { createFlow, deleteFlow, duplicateFlow, getFlows, getFlowTemplates, pauseFlow, resumeFlow } from "@/services/api/chaser-flows";
import type { FlowSummary } from "@/types/automations";

export function useAutomations() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const query = useQuery({ queryKey: ["chaser", "flows"], queryFn: getFlows });
  const templates = useQuery({ queryKey: ["chaser", "flow-templates"], queryFn: getFlowTemplates, staleTime: Infinity });
  const [pendingDelete, setPendingDelete] = useState<FlowSummary | null>(null);
  const [pendingDuplicate, setPendingDuplicate] = useState<FlowSummary | null>(null);
  const refresh = () => queryClient.invalidateQueries({ queryKey: ["chaser", "flows"] });

  const create = useMutation({
    mutationFn: createFlow,
    onSuccess: (flow) => router.push(`/chaser/automations/${flow.id}`),
  });

  const remove = useMutation({
    mutationFn: deleteFlow,
    onSuccess: () => {
      setPendingDelete(null);
      refresh();
      toast.success("Automation deleted");
    },
  });

  const duplicate = useMutation({
    mutationFn: ({ flow, campaignId }: { flow: FlowSummary; campaignId: number }) => duplicateFlow(flow.id, { campaign_id: campaignId }),
    onSuccess: (copy) => {
      setPendingDuplicate(null);
      refresh();
      toast.success(`Copied to ${copy.project.title} as a draft`);
    },
  });

  const togglePause = useMutation({
    mutationFn: (flow: FlowSummary) => (flow.status === "paused" ? resumeFlow(flow.id) : pauseFlow(flow.id)),
    onSuccess: (flow) => {
      refresh();
      toast.success(flow.status === "paused" ? "Automation paused" : "Automation resumed");
    },
  });

  return {
    flows: query.data?.flows ?? [],
    projects: query.data?.projects ?? [],
    isLoading: query.isLoading,
    isError: query.isError,
    // Guest automations are made when an invitation is scheduled, so they aren't offered here.
    templates: (templates.data ?? []).filter((template) => template.scope !== "guest"),
    create: (campaignId: number, name: string, templateId: string) => create.mutate({ campaign_id: campaignId, name, template_id: templateId }),
    isCreating: create.isPending,
    pendingDelete,
    askDelete: setPendingDelete,
    cancelDelete: () => setPendingDelete(null),
    confirmDelete: () => pendingDelete && remove.mutate(pendingDelete.id),
    isDeleting: remove.isPending,
    pendingDuplicate,
    askDuplicate: setPendingDuplicate,
    cancelDuplicate: () => setPendingDuplicate(null),
    confirmDuplicate: (campaignId: number) => pendingDuplicate && duplicate.mutate({ flow: pendingDuplicate, campaignId }),
    isDuplicating: duplicate.isPending,
    togglePause: (flow: FlowSummary) => togglePause.mutate(flow),
  };
}

export type AutomationsState = ReturnType<typeof useAutomations>;
