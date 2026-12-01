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

  const [page, setPage] = useState(1);
  const totalPages = Math.max(1, Math.ceil(artists.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const pageArtists = artists.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE,
  );

  const goToPage = (next: number) => {
    setPage(next);
    document
      .getElementById("dashboard-scroll-container")
      ?.scrollTo({ top: 0, behavior: "smooth" });
  };

  const setQuery = (value: string) => {
    search.setQuery(value);
    setPage(1);
  };

  return {
    ...search,
    setQuery,
    artists: pageArtists,
    hasArtists: artists.length > 0,
    currentPage,
    totalPages,
    setPage: goToPage,
    isLoading,
    isError,
  };
}
