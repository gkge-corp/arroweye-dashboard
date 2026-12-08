"use client";

import { useMutation, useQueries, useQuery, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { getCampaignOptions } from "@/services/api/projects";
import { connectProjectSheet, createMeeting, extractMeeting, getProjectSheet, readMinutesPdf } from "@/services/api/chaser";
import type { MeetingType } from "@/types/chaser";

const today = () => new Date().toISOString().slice(0, 10);
const TEXT_FILE = /\.(txt|md)$/i;
const PDF_FILE = /\.pdf$/i;
export const MINUTES_FILE_TYPES = ".txt,.md,.pdf,text/plain,text/markdown,application/pdf";

export function useNewMeeting() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [campaignIds, setCampaignIds] = useState<number[]>([]);
  const [meetingDate, setMeetingDate] = useState(today);
  const [meetingType, setMeetingType] = useState<MeetingType>("recurring");
  const [minutesText, setMinutesText] = useState("");

  const { data: campaigns = [] } = useQuery({ queryKey: ["campaigns", "options"], queryFn: getCampaignOptions });

  const sheets = useQueries({
    queries: campaignIds.map((id) => ({
      queryKey: ["chaser", "sheet", id],
      queryFn: () => getProjectSheet(id),
      retry: false,
    })),
  });
  const sheetOf = (id: number) => sheets[campaignIds.indexOf(id)]?.data;
  const sheetFailed = (id: number) => Boolean(sheets[campaignIds.indexOf(id)]?.isError);
  const sheetChecking = (id: number) => Boolean(sheets[campaignIds.indexOf(id)]?.isFetching);
  const retrySheet = (id: number) => sheets[campaignIds.indexOf(id)]?.refetch();
  const allConnected = campaignIds.length > 0 && campaignIds.every((id) => sheetOf(id)?.connected);
  const minutesReady = minutesText.trim().length >= 20;
  const nextStep =
    campaignIds.length === 0
      ? "Pick the projects this meeting covers."
      : campaignIds.some(sheetFailed)
        ? "Couldn't check a project's sheet. Retry it above."
        : !allConnected
          ? "Every project needs a connected sheet."
          : !minutesReady
            ? "Paste or upload the minutes."
            : null;

  const connect = useMutation({
    mutationFn: ({ id, url }: { id: number; url: string }) => connectProjectSheet(id, url),
    onSuccess: (sheet, { id }) => {
      queryClient.setQueryData(["chaser", "sheet", id], sheet);
      toast.success("Project sheet connected. Tasks are added to it when you approve them.");
    },
  });

  // Create first, then read: if reading fails the meeting still exists and can be retried from its page.
  const submit = useMutation({
    mutationFn: async () => {
      const meeting = await createMeeting({
        campaign_ids: campaignIds,
        meeting_date: meetingDate,
        meeting_type: meetingType,
        minutes_text: minutesText,
      });
      await extractMeeting(meeting.meeting_id).catch((error: unknown) => {
        console.error("Minutes extraction failed:", error);
      });
      return meeting;
    },
    onSuccess: (meeting) => router.push(`/chaser/meetings/${meeting.meeting_id}`),
  });

  const toggleCampaign = (id: number) =>
    setCampaignIds((ids) => (ids.includes(id) ? ids.filter((value) => value !== id) : [...ids, id]));

  // PDFs are read on the server; the text lands in the minutes box so it can be checked first.
  const readPdf = useMutation({
    mutationFn: readMinutesPdf,
    onSuccess: ({ text }) => setMinutesText(text),
  });

  const loadFile = async (file: File) => {
    if (PDF_FILE.test(file.name)) {
      readPdf.mutate(file);
      return;
    }
    if (!TEXT_FILE.test(file.name)) {
      toast.error("Upload a PDF, .txt or .md file, or paste the minutes.");
      return;
    }
    setMinutesText(await file.text());
  };

  return {
    campaigns,
    campaignIds,
    toggleCampaign,
    meetingDate,
    setMeetingDate,
    meetingType,
    setMeetingType,
    minutesText,
    setMinutesText,
    loadFile,
    isReadingFile: readPdf.isPending,
    sheetOf,
    sheetFailed,
    sheetChecking,
    retrySheet,
    connectSheet: (id: number, url: string) => connect.mutate({ id, url }),
    isConnecting: connect.isPending,
    nextStep,
    canSubmit: !nextStep && !submit.isPending,
    submit: () => submit.mutate(),
    isSubmitting: submit.isPending,
  };
}

export type NewMeetingState = ReturnType<typeof useNewMeeting>;
