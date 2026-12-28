import { format, parseISO } from "date-fns";
import { AMOUNT_ERROR, parseAmount } from "@/lib/canopy/format";
import type { CanopyTenancy, CanopyTenancyFields } from "@/types/canopy";

type Field = keyof CanopyTenancyFields;

export interface TenancyColumn {
  field: Field;
  label: string;
  kind: "text" | "long" | "amount" | "date" | "year" | "property" | "occupancy" | "rent";
  /** Column width, as a Tailwind class. */
  width: string;
  /** This column's name in a tenancy's `missing` list. */
  missingAs?: string;
}

export const TENANCY_COLUMNS: TenancyColumn[] = [
  { field: "tenant", label: "Tenant", kind: "text", width: "min-w-60" },
  { field: "property", label: "Property", kind: "property", width: "min-w-64" },
  { field: "unit", label: "Unit / space", kind: "text", width: "min-w-40" },
  { field: "occupancy_status", label: "Occupancy", kind: "occupancy", width: "min-w-44", missingAs: "Occupancy status" },
  { field: "rent", label: "Annual rent", kind: "amount", width: "min-w-36", missingAs: "Annual rent" },
  { field: "rent_status", label: "Rent status", kind: "rent", width: "min-w-40" },
  { field: "next_due_date", label: "Next rent due", kind: "date", width: "min-w-36", missingAs: "Next rent due" },
  { field: "start_date", label: "Lease start", kind: "date", width: "min-w-36", missingAs: "Lease start" },
  { field: "end_date", label: "Lease expiry", kind: "date", width: "min-w-36", missingAs: "Lease expiry" },
  { field: "contacts", label: "Contact numbers", kind: "long", width: "min-w-44" },
  { field: "rent_period_start", label: "Rent period start", kind: "date", width: "min-w-36" },
  { field: "rent_year", label: "Rent year", kind: "year", width: "min-w-28", missingAs: "Rent year" },
  { field: "unit_ids", label: "Unit IDs", kind: "long", width: "min-w-56", missingAs: "Unit ID" },
  { field: "last_verified", label: "Last verified", kind: "date", width: "min-w-36" },
  { field: "verified_by", label: "Verified by", kind: "text", width: "min-w-40" },
  { field: "notes", label: "Notes", kind: "long", width: "min-w-64" },
];

export type ChoiceKind = Extract<TenancyColumn["kind"], "property" | "occupancy" | "rent">;

export const isChoice = (kind: TenancyColumn["kind"]): kind is ChoiceKind => kind === "property" || kind === "occupancy" || kind === "rent";

/** What to call a tenancy that may have no tenant. */
export const tenancyName = ({ tenant, unit, ref }: Pick<CanopyTenancy, "tenant" | "unit" | "ref">) => tenant ?? unit ?? ref ?? "this tenancy";

type Value = CanopyTenancyFields[Field];

/** A value as shown in its cell. */
export function formatCell({ kind }: TenancyColumn, value: Value) {
  if (value === null || value === "") return "";
  if (kind === "amount") return `₦${Number(value).toLocaleString("en-NG")}`;
  if (kind === "date") return format(parseISO(String(value)), "d MMM yyyy");
  return String(value);
}

/** A value as text to edit. */
export const editText = ({ kind }: TenancyColumn, value: Value) => (value === null ? "" : kind === "amount" ? Number(value).toLocaleString("en-NG") : String(value));

/** What was typed into a cell, as a value to save. */
export function parseCell({ kind }: TenancyColumn, typed: string): { value: Value } | { error: string } {
  const text = typed.trim();
  if (!text) return { value: null };
  if (kind === "year") return /^20\d{2}$/.test(text) ? { value: Number(text) } : { error: "Enter a year like 2026." };
  if (kind !== "amount") return { value: text };
  const amount = parseAmount(text);
  return amount === null ? { error: AMOUNT_ERROR } : { value: amount };
}
