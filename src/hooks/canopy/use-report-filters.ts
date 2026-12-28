"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import type { CanopyReportFilters } from "@/types/canopy-reports";

const FILTERS = ["year", "from", "to", "property", "occupancy", "rent_status", "maintenance_status", "expiry_days"] as const;
const PERIOD = ["year", "from", "to"] as const;

/** The report filters, kept in the address so a view can be shared or returned to. */
export function useReportFilters() {
  const router = useRouter();
  const pathname = usePathname() ?? "";
  const params = useSearchParams();
  const filters: CanopyReportFilters = Object.fromEntries(FILTERS.flatMap((name) => (params?.get(name) ? [[name, params.get(name)]] : [])));

  const show = (next: CanopyReportFilters) => {
    const query = new URLSearchParams(Object.entries(next).filter(([, value]) => value)).toString();
    router.replace(query ? `${pathname}?${query}` : pathname, { scroll: false });
  };
  const period = new URLSearchParams(PERIOD.flatMap((name) => (filters[name] ? [[name, filters[name]]] : []))).toString();
  const withPeriod = (path: string) => (period ? `${path}?${period}` : path);

  return {
    filters,
    set: (changes: CanopyReportFilters) => show({ ...filters, ...changes }),
    setYear: (year: string) => show({ ...filters, year, from: "", to: "" }),
    setDates: (from: string, to: string) => show({ ...filters, from, to, year: to.slice(0, 4) }),
    clear: () => router.replace(withPeriod(pathname), { scroll: false }),
    /** Whether anything beyond the period narrows the report. */
    isNarrowed: FILTERS.some((name) => name !== "expiry_days" && !PERIOD.some((part) => part === name) && filters[name]),
    propertyHref: (id: number) => withPeriod(`/canopy/properties/${id}`),
    portfolioHref: withPeriod("/canopy"),
  };
}

export type ReportFiltersState = ReturnType<typeof useReportFilters>;
