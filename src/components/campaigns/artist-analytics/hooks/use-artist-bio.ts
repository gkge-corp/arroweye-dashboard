"use client";

import { useEffect } from "react";
import { useQuery } from "@tanstack/react-query";

import {
  fetchArtistAnalytics,
  toArtistParams,
  type ArtistQuery,
} from "./fetch-artist-analytics";

/** The AI-written bio shared with the artist's canvas page; hidden when it fails. */
export function useArtistBio(query: ArtistQuery) {
  const { data, isLoading, error } = useQuery({
    queryKey: ["artist-bio", query.isrc, query.artist],
    queryFn: () =>
      fetchArtistAnalytics<{ bio: string | null }>(
        "artist-bio",
        toArtistParams(query),
      ),
    enabled: Boolean(query.isrc),
    staleTime: 30 * 60_000,
    retry: false,
  });

  useEffect(() => {
    if (error) console.error("Artist bio failed:", error);
  }, [error]);

  return {
    artistBio: data?.bio ?? null,
    isArtistBioLoading: isLoading,
  };
}
