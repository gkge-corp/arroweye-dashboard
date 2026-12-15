import { useState } from "react";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { useDebouncedValue } from "@/hooks/use-debounced-value";
import { getAdminList, type AdminResource } from "@/services/api/admin";

const PAGE_SIZE = 25;
const SEARCH_DEBOUNCE_MS = 300;

/** Search, filter and page state for one admin list; filters left as "" are not sent. */
export function useAdminList<R extends AdminResource>(
  resource: R,
  initialFilters: Record<string, string> = {},
) {
  const [search, setSearch] = useState("");
  const [filters, setFilters] = useState(initialFilters);
  const [page, setPage] = useState(1);
  const debouncedSearch = useDebouncedValue(search, SEARCH_DEBOUNCE_MS);

  const activeFilters = Object.fromEntries(
    Object.entries(filters).filter(([, value]) => value !== ""),
  );
  const params = {
    ...activeFilters,
    search: debouncedSearch.trim() || undefined,
    page,
    page_size: PAGE_SIZE,
  };

  const query = useQuery({
    queryKey: ["admin", resource, "list", params],
    queryFn: () => getAdminList(resource, params),
    placeholderData: keepPreviousData,
  });

  const updateSearch = (value: string) => {
    setSearch(value);
    setPage(1);
  };

  const setFilter = (key: string, value: string) => {
    setFilters((current) => ({ ...current, [key]: value }));
    setPage(1);
  };

  return {
    search,
    setSearch: updateSearch,
    filters,
    setFilter,
    page,
    setPage,
    data: query.data,
    isLoading: query.isLoading,
    isFetching: query.isFetching,
  };
}
