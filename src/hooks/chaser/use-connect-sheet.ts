"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { connectProjectSheet } from "@/services/api/chaser";
import { useInvitationsQuery } from "./use-invitations";
import { useSheetsQuery } from "./use-sheets";

const SHEETS_PATH = "/chaser/sheets";
/** Opens the sheets tab with the connect dialog already up. */
export const CONNECT_SHEET_PATH = `${SHEETS_PATH}?connect=1`;

export function useConnectSheet() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const isOpen = Boolean(useSearchParams()?.has("connect"));
  const sheets = useSheetsQuery();
  // The invitations list carries every project the viewer manages and the address sheets are shared with.
  const managed = useInvitationsQuery();
  const [projectId, setProjectId] = useState("");
  const [url, setUrl] = useState("");

  const connectedIds = new Set(sheets.data?.filter((project) => project.kind === "tasks").map((project) => project.id));
  const projects = (managed.data?.projects ?? []).filter((project) => !connectedIds.has(project.id));

  const setOpen = (open: boolean) => {
    setProjectId("");
    setUrl("");
    router.replace(open ? CONNECT_SHEET_PATH : SHEETS_PATH, { scroll: false });
  };

  const connect = useMutation({
    mutationFn: () => connectProjectSheet(Number(projectId), url.trim()),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["chaser"] });
      toast.success("Project sheet connected. You can now pick this project in automations.");
      setOpen(false);
    },
  });

  return {
    isOpen,
    setOpen,
    projects,
    shareWith: managed.data?.share_with,
    isLoading: sheets.isLoading || managed.isLoading,
    isError: sheets.isError || managed.isError,
    projectId,
    setProjectId,
    url,
    setUrl,
    connect: () => connect.mutate(),
    isConnecting: connect.isPending,
    canConnect: Boolean(projectId && url.trim()) && !connect.isPending,
  };
}
