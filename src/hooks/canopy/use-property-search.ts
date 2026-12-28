"use client";

import { useState } from "react";
import type { CanopyPropertyLine } from "@/types/canopy-reports";

export function usePropertySearch(properties: CanopyPropertyLine[]) {
  const [search, setSearch] = useState("");
  const wanted = search.trim().toLowerCase();
  const shown = properties.filter(({ name, address, code }) => [name, address, code].some((value) => value?.toLowerCase().includes(wanted)));
  return { search, setSearch, shown };
}
