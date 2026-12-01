"use client";

import React from "react";

import { DEFAULT_FOLLOWER_RANGE } from "@/lib/music-analytics/artist/follower-growth";

import type { ArtistQuery } from "./fetch-artist-analytics";
import { useArtistAudience } from "./use-artist-audience";
import { useArtistBio } from "./use-artist-bio";
import {
  useArtistFollowerHistory,
  type FollowerRange,
} from "./use-artist-follower-history";
import { useArtistProfile } from "./use-artist-profile";
import { useArtistSummary } from "./use-artist-summary";
import { useArtistTopTracks } from "./use-artist-top-tracks";
import { useFollowerGrowth } from "./use-follower-growth";

/** Every artist section, keyed off the campaign's linked song. */
export function useArtistAnalytics(campaignId: string, query: ArtistQuery) {
  const [followerRange, setFollowerRange] = React.useState<FollowerRange>(
    DEFAULT_FOLLOWER_RANGE,
  );
  const followerHistory = useArtistFollowerHistory(query, followerRange);
  const { followerPlatforms, followerPoints } = followerHistory;
  const followerGrowth = useFollowerGrowth(followerPlatforms, followerPoints);

  return {
    followerRange,
    setFollowerRange,
    followerGrowth,
    ...useArtistProfile(query),
    ...useArtistBio(query),
    ...followerHistory,
    ...useArtistSummary(campaignId, followerRange, Boolean(query.isrc)),
    ...useArtistTopTracks(query),
    ...useArtistAudience(query),
  };
}
