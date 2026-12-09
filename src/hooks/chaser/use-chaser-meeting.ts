"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { toast } from "sonner";
import {
  approveMeetingItems,
  approveMeetingRecap,
  extractMeeting,
  getMeeting,
  sendMeetingRecap,
  updateMeetingItem,
  updateMeetingRecap,
} from "@/services/api/chaser";
import type { ApproveResult, ExtractedItem, MeetingDetail, UpdateItemInput, UpdateRecapInput } from "@/types/chaser";

/** Toast for what the approval did to the project sheets, so a failed write is never silent. */
function reportSheetResult(result: ApproveResult) {
  const sheets = Object.values(result.sheet);
  const conflicts = sheets.flatMap((sheet) => sheet.conflicts);
  if (sheets.some((sheet) => sheet.failed)) {
    toast.warning("Tasks approved, but the project sheet could not be updated. Chaser will retry.");
  } else if (conflicts.length) {
    toast.warning(`Tasks approved. ${conflicts.join(", ")} changed in the sheet and need review.`);
  } else {
    toast.success(`${result.approved.length} task(s) approved and written to the sheet`);
  }
}

/** An action can be approved once it has a project and nothing left to confirm. */
export const isReadyToApprove = (item: ExtractedItem) =>
  item.kind === "action" && item.review_state === "pending" && item.campaign_id !== null && item.needs_confirmation.length === 0;

export function useChaserMeeting(meetingId: string) {
  const queryClient = useQueryClient();
  const queryKey = ["chaser", "meeting", meetingId];
  const [selectedIds, setSelectedIds] = useState<number[]>([]);

  const query = useQuery({ queryKey, queryFn: () => getMeeting(meetingId) });
  const setMeeting = (meeting: MeetingDetail) => queryClient.setQueryData(queryKey, meeting);

  const extract = useMutation({ mutationFn: () => extractMeeting(meetingId), onSuccess: setMeeting });

  const updateItem = useMutation({
    mutationFn: ({ itemId, input }: { itemId: number; input: UpdateItemInput }) =>
      updateMeetingItem(meetingId, itemId, input),
    onSuccess: (meeting, { input }) => {
      setMeeting(meeting);
      if (input.fields) toast.success("Changes saved");
    },
  });

  const approve = useMutation({
    mutationFn: () => approveMeetingItems(meetingId, selectedIds),
    onSuccess: (result) => {
      setMeeting(result.meeting);
      setSelectedIds([]);
      reportSheetResult(result);
    },
  });

  const updateRecap = useMutation({
    mutationFn: (input: UpdateRecapInput) => updateMeetingRecap(meetingId, input),
    onSuccess: setMeeting,
  });

  const approveRecap = useMutation({
    mutationFn: () => approveMeetingRecap(meetingId),
    onSuccess: (meeting) => {
      setMeeting(meeting);
      toast.success("Recap approved");
    },
  });

  const sendRecap = useMutation({
    mutationFn: () => sendMeetingRecap(meetingId),
    onSuccess: ({ meeting, sent, failed }) => {
      setMeeting(meeting);
      if (failed.length) toast.warning(`Sent to ${sent}. Not delivered to ${failed.join(", ")}.`);
      else toast.success(`Recap sent to ${sent} recipient(s)`);
    },
  });

  const toggleSelected = (itemId: number) =>
    setSelectedIds((ids) => (ids.includes(itemId) ? ids.filter((id) => id !== itemId) : [...ids, itemId]));
  const readyIds = (query.data?.items ?? []).filter(isReadyToApprove).map((item) => item.id);
  const allReadySelected = readyIds.length > 0 && readyIds.every((id) => selectedIds.includes(id));
  const toggleAllReady = () => setSelectedIds(allReadySelected ? [] : readyIds);

  return {
    meeting: query.data,
    isLoading: query.isLoading,
    isError: query.isError,
    extract: () => extract.mutate(),
    isExtracting: extract.isPending,
    updateItem: (itemId: number, input: UpdateItemInput) => updateItem.mutate({ itemId, input }),
    isUpdatingItem: updateItem.isPending,
    savingItemId: updateItem.isPending && updateItem.variables.input.fields ? updateItem.variables.itemId : null,
    selectedIds,
    toggleSelected,
    readyCount: readyIds.length,
    allReadySelected,
    toggleAllReady,
    approve: () => approve.mutate(),
    isApproving: approve.isPending,
    updateRecap: (input: UpdateRecapInput) => updateRecap.mutate(input),
    approveRecap: () => approveRecap.mutate(),
    sendRecap: () => sendRecap.mutate(),
    isRecapBusy: updateRecap.isPending || approveRecap.isPending || sendRecap.isPending,
  };
}

export type ChaserMeetingState = ReturnType<typeof useChaserMeeting>;
