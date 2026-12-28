"use client";

import { useState } from "react";
import { AMOUNT_ERROR, parseAmount } from "@/lib/canopy/format";
import type { CanopyNewTenancy } from "@/types/canopy";

const BLANK = { property: "", tenant: "", unit: "", rent: "", rent_status: "", occupancy_status: "", next_due_date: "", start_date: "", end_date: "", contacts: "" };

type Draft = typeof BLANK;
export type AddTenancyField = keyof Draft;

function findErrors(draft: Draft): Partial<Record<AddTenancyField, string>> {
  return {
    ...(!draft.property.trim() && { property: "Pick a property." }),
    ...(!draft.tenant.trim() && draft.occupancy_status !== "vacant" && { tenant: "Enter a name, or set Occupancy to Vacant." }),
    ...(draft.rent.trim() && parseAmount(draft.rent) === null && { rent: AMOUNT_ERROR }),
    ...(draft.start_date && draft.end_date && draft.end_date < draft.start_date && { end_date: "The lease can't expire before it starts." }),
  };
}

/** The "Add tenancy" form. */
export function useAddTenancy(onAdd: (tenancy: CanopyNewTenancy, onAdded: () => void) => void) {
  const [isOpen, setOpen] = useState(false);
  const [draft, setDraft] = useState<Draft>(BLANK);
  // Mistakes are only pointed out once someone has tried to add it.
  const [isTried, setIsTried] = useState(false);
  const errors = findErrors(draft);

  const set = (field: AddTenancyField) => (value: string) => setDraft((current) => ({ ...current, [field]: value }));

  const submit = () => {
    setIsTried(true);
    if (Object.keys(errors).length) return;
    const { rent, ...text } = draft;
    const filled = Object.fromEntries(Object.entries(text).filter(([, value]) => value.trim())) as Omit<Draft, "rent">;
    onAdd({ ...filled, rent: rent.trim() ? parseAmount(rent) : null }, () => {
      setOpen(false);
      setDraft(BLANK);
      setIsTried(false);
    });
  };

  return { isOpen, setOpen, draft, set, submit, errors: isTried ? errors : {}, isVacant: draft.occupancy_status === "vacant" };
}
