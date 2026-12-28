"use client";

import { useState } from "react";
import type { CanopyTenancy } from "@/types/canopy";

/** Narrows the tenancies by search text, property, and whether details are missing. */
export function useTenancyFilters(tenancies: CanopyTenancy[]) {
  const [search, setSearch] = useState("");
  const [property, setProperty] = useState("");
  const [onlyMissing, setOnlyMissing] = useState(false);

  const wanted = search.trim().toLowerCase();
  const shown = tenancies.filter(
    (tenancy) =>
      (!property || tenancy.property === property) &&
      (!onlyMissing || tenancy.missing.length > 0) &&
      (!wanted || [tenancy.ref, tenancy.tenant, tenancy.property, tenancy.unit, tenancy.contacts].some((value) => value?.toLowerCase().includes(wanted))),
  );

  return { shown, search, setSearch, property, setProperty, onlyMissing, setOnlyMissing };
}

export type TenancyFilters = ReturnType<typeof useTenancyFilters>;
