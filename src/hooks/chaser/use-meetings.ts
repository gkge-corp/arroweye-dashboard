"use client";

import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { getMeetings } from "@/services/api/chaser";
import type { MeetingListItem } from "@/types/chaser";

export type MeetingStage = "unread" | "review" | "approved";
export type MeetingFilter = "all" | MeetingStage;

export const meetingStage = (meeting: MeetingListItem): MeetingStage => {
  if (meeting.status === "draft") return "unread";
  if (meeting.status === "approved") return "approved";
  return "review";
};

const matchesSearch = (meeting: MeetingListItem, query: string) =>
  !query ||
  meeting.meeting_id.toLowerCase().includes(query) ||
  meeting.projects.some((project) => project.title.toLowerCase().includes(query) || project.code?.toLowerCase().includes(query));

export function useMeetings() {
  const query = useQuery({ queryKey: ["chaser", "meetings"], queryFn: getMeetings });
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<MeetingFilter>("all");

  const all = query.data ?? [];
  const searched = all.filter((meeting) => matchesSearch(meeting, search.trim().toLowerCase()));
  const countOf = (stage: MeetingFilter) =>
    stage === "all" ? searched.length : searched.filter((meeting) => meetingStage(meeting) === stage).length;

  return {
    isLoading: query.isLoading,
    isError: query.isLoadingError,
    hasAny: all.length > 0,
    meetings: filter === "all" ? searched : searched.filter((meeting) => meetingStage(meeting) === filter),
    search,
    setSearch,
    filter,
    setFilter,
    countOf,
  };
}

export type MeetingsState = ReturnType<typeof useMeetings>;
