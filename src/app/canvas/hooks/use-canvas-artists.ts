"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";

import { useSearchFilter, useSearchQuery } from "@/hooks/use-table-search";
import { getArtists } from "@/services/api/artists";
import type { Artist } from "@/types/api";

const NO_ARTISTS: Artist[] = [];
const PAGE_SIZE = 24;

const artistSearchText = (artist: Artist) => [artist.name, ...artist.countries];

export function useCanvasArtists() {
  const search = useSearchQuery();
  const { data, isLoading, isError } = useQuery({
    queryKey: ["artists"],
    queryFn: getArtists,
    staleTime: 5 * 60 * 1000,
  });

  const artists = useSearchFilter(
    data?.results ?? NO_ARTISTS,
    search.deferredQuery,
    artistSearchText,
  );

  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const visibleArtists = artists.slice(0, visibleCount);
  const hasMore = visibleCount < artists.length;

  const loadMore = () => {
    if (hasMore) setVisibleCount((count) => count + PAGE_SIZE);
  };

  const setQuery = (value: string) => {
    search.setQuery(value);
    setVisibleCount(PAGE_SIZE);
  };

  return {
    ...search,
    setQuery,
    artists: visibleArtists,
    hasArtists: artists.length > 0,
    hasMore,
    loadMore,
    isLoading,
    isError,
  };
}
