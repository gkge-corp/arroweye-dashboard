"use client";

import { useState } from "react";
import type { CanopyNewTenancy } from "@/types/canopy";

const BLANK = { property: "", tenant: "", unit: "", rent: "", rent_status: "", occupancy_status: "", next_due_date: "", start_date: "", end_date: "", contacts: "" };

type Draft = typeof BLANK;

/** The "Add tenancy" form. */
export function useAddTenancy(onAdd: (tenancy: CanopyNewTenancy, onAdded: () => void) => void) {
  const [isOpen, setOpen] = useState(false);
  const [draft, setDraft] = useState<Draft>(BLANK);

  const set = (field: keyof Draft) => (value: string) => setDraft((current) => ({ ...current, [field]: value }));

  const submit = () => {
    const { rent, ...text } = draft;
    const filled = Object.fromEntries(Object.entries(text).filter(([, value]) => value.trim())) as Omit<Draft, "rent">;
    onAdd({ ...filled, rent: rent ? Number(rent) : null }, () => {
      setOpen(false);
      setDraft(BLANK);
    });
  };

  return { isOpen, setOpen, draft, set, submit, canSubmit: !!draft.property.trim() && (!!draft.tenant.trim() || draft.occupancy_status === "vacant") };
}
