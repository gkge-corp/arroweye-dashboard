"use client";

import { useInfiniteQuery } from "@tanstack/react-query";
import { useState } from "react";
import { getCanopyFigureRows } from "@/services/api/canopy-reports";
import type { CanopyFigure, CanopyReportFilters } from "@/types/canopy-reports";

/** Which figure's source rows are open. */
export function useOpenFigure() {
  const [figure, setFigure] = useState<CanopyFigure | null>(null);
  return { figure, open: setFigure, close: () => setFigure(null) };
}

/** The rows behind a figure, a page at a time. */
export function useFigureRows(figure: CanopyFigure, filters: CanopyReportFilters) {
  const query = useInfiniteQuery({
    queryKey: ["canopy", "rows", figure, filters],
    queryFn: ({ pageParam }) => getCanopyFigureRows(figure, filters, pageParam),
    initialPageParam: 0,
    getNextPageParam: (page) => page.next_offset,
  });
  return {
    pages: query.data?.pages ?? [],
    total: query.data?.pages[0]?.total,
    isLoading: query.isLoading,
    isError: query.isLoadingError,
    hasMore: query.hasNextPage,
    isLoadingMore: query.isFetchingNextPage,
    showMore: () => void query.fetchNextPage(),
  };
}
