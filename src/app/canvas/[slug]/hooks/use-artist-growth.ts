"use client";

import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";

import { useFollowerGrowth } from "@/components/campaigns/artist-analytics/hooks/use-follower-growth";
import {
  DEFAULT_FOLLOWER_RANGE,
  type FollowerHistory,
  type FollowerRange,
} from "@/lib/music-analytics/artist/follower-growth";
import { getArtistFollowerHistory, getArtistSummary } from "@/services/api/artists";

const NO_PLATFORMS: FollowerHistory["platforms"] = [];
const NO_POINTS: FollowerHistory["points"] = [];

/** Follower history, per-platform growth and the AI summary for the selected range. */
export function useArtistGrowth(slug: string, enabled: boolean) {
  const [range, setRange] = useState<FollowerRange>(DEFAULT_FOLLOWER_RANGE);

  const history = useQuery({
    queryKey: ["artist-follower-history", slug, range],
    queryFn: () => getArtistFollowerHistory(slug, range),
    enabled,
    staleTime: 5 * 60_000,
  });

  const summary = useQuery({
    queryKey: ["artist-summary", slug, range],
    queryFn: () => getArtistSummary(slug, range),
    enabled,
    staleTime: 30 * 60_000,
    retry: false,
  });

  // The card hides the summary on failure, so the reason is only logged.
  useEffect(() => {
    if (summary.error) console.error("Artist summary failed:", summary.error);
  }, [summary.error]);

  const platforms = history.data?.platforms ?? NO_PLATFORMS;
  const points = history.data?.points ?? NO_POINTS;

  return {
    range,
    setRange,
    platforms,
    points,
    growth: useFollowerGrowth(platforms, points),
    isHistoryLoading: history.isLoading,
    hasHistoryError: history.isError,
    summary: summary.data?.summary ?? null,
    isSummaryLoading: summary.isLoading,
  };
}
