"use client";

import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { getCanopyPortfolio, getCanopyProperty } from "@/services/api/canopy-reports";
import type { CanopyReportFilters } from "@/types/canopy-reports";

export function useCanopyPortfolio(filters: CanopyReportFilters) {
  // The last report stays up while a changed filter loads.
  return useQuery({ queryKey: ["canopy", "portfolio", filters], queryFn: () => getCanopyPortfolio(filters), placeholderData: keepPreviousData });
}

export const canopyPropertyKey = (propertyId: number) => ["canopy", "property", propertyId];

export function useCanopyProperty(propertyId: number, filters: CanopyReportFilters) {
  return useQuery({
    queryKey: [...canopyPropertyKey(propertyId), filters],
    queryFn: () => getCanopyProperty(propertyId, filters),
    placeholderData: (previous) => (previous?.property.id === propertyId ? previous : undefined),
  });
}
