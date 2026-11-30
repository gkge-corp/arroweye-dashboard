"use client";

import { useEffect } from "react";
import { useQuery } from "@tanstack/react-query";

import { getArtistBio } from "@/services/api/artists";

/** The AI-written bio, falling back to the provider's bio if it can't be loaded. */
export function useArtistBio(slug: string, fallback: string | null, enabled: boolean) {
  const { data, isLoading, error } = useQuery({
    queryKey: ["artist-bio", slug],
    queryFn: () => getArtistBio(slug),
    enabled,
    staleTime: 30 * 60_000,
    retry: false,
  });

  useEffect(() => {
    if (error) console.error("Artist bio failed:", error);
  }, [error]);

  return {
    bio: data?.bio ?? fallback,
    isBioLoading: enabled && isLoading,
  };
}
