export type CanopyOccupancyStatus = "occupied" | "vacant" | "under_verification";
export type CanopyRentStatus = "paid" | "part_paid" | "overdue" | "due_today" | "not_yet_due" | "schedule_needed";
export type CanopyRepairStatus =
  | "reported"
  | "awaiting_approval"
  | "assigned"
  | "in_progress"
  | "on_hold"
  | "to_confirm"
  | "completed"
  | "verified"
  | "closed";
export type CanopyRepairPriority = "low" | "medium" | "high" | "urgent";

/** Figures whose rows can be opened. */
export type CanopyFigure =
  | "rent_collected"
  | "annual_rent"
  | "operating_expenses"
  | "net_operating_income"
  | "paid_without_receipt"
  | "units"
  | "occupied_units"
  | "vacant_units"
  | "under_verification_units"
  | "unclear_units"
  | "occupancy_rate"
  | "lease_expiries"
  | "expired_leases"
  | "tenancies_without_units"
  | "tenancies_without_rent"
  | "tenancies_without_expiry"
  | "tenancies_without_year"
  | "unallocated_receipts"
  | "unallocated_expenses"
  | "other_expenses"
  | "repairs"
  | "open_repairs"
  | "earlier_open_repairs"
  | "repair_spend"
  | "completed_repairs"
  | "unallocated_repairs"
  | "repairs_without_dates"
  | "repairs_without_cost";

export interface CanopyReportFilters {
  year?: string;
  from?: string;
  to?: string;
  property?: string;
  occupancy?: string;
  rent_status?: string;
  maintenance_status?: string;
  expiry_days?: string;
}

/** A figure that can't be stated, with why. */
export interface CanopyUnknownFigure {
  value: null;
  reason: string;
}

export interface CanopyMoneyFigure {
  value: number;
  count: number;
  /** The part that matches nothing in the register, already in the value. */
  unallocated: number;
  usd_converted: number;
  usd_left_out: number;
}

export interface CanopyRepairFigures {
  total: number;
  open: number;
  open_from_earlier: number;
  by_status: Partial<Record<CanopyRepairStatus, number>>;
  open_by_priority: Partial<Record<CanopyRepairPriority | "not_set", number>>;
  spend: number;
  average_open_days: number | null;
  oldest_open_days: number | null;
  completed: number;
  average_turnaround_days: number | null;
}

export interface CanopyFigures {
  rent_collected: CanopyMoneyFigure | CanopyUnknownFigure;
  annual_rent: { value: number; count: number };
  rent_due: CanopyUnknownFigure;
  outstanding_rent: CanopyUnknownFigure;
  collection_rate: CanopyUnknownFigure;
  operating_expenses: CanopyMoneyFigure | CanopyUnknownFigure;
  net_operating_income: { value: number; usd_left_out: number } | CanopyUnknownFigure;
  ngn_per_usd: number | null;
  paid_without_receipt: number | null;
  marked_paid: number;
  properties: number;
  units: number;
  occupied_units: number;
  vacant_units: number;
  under_verification_units: number;
  unclear_units: number;
  occupancy_rate: number | null;
  lease_expiries: number;
  expired_leases: number;
  repairs: CanopyRepairFigures | null;
}

export interface CanopyPropertySummary {
  id: number;
  code: string | null;
  name: string;
  address: string | null;
}

export interface CanopyPropertyLine extends CanopyPropertySummary {
  in_register: boolean;
  units: number;
  occupied: number;
  vacant: number;
  under_verification: number;
  unclear: number;
  occupancy_rate: number | null;
  annual_rent: number;
  rent_collected: number;
  operating_expenses: number;
  net_operating_income: number | null;
  open_repairs: number;
  repair_spend: number;
}

export interface CanopyReportGap {
  message: string;
  count: number;
  figure: CanopyFigure | null;
}

export interface CanopyUnitRow {
  code: string;
  property_id: number;
  property: string | null;
  status: CanopyOccupancyStatus | "unclear";
  is_conflict: boolean;
  tenancies: { id: number; ref: string | null; tenant: string | null; rent_status: CanopyRentStatus | null }[];
}

export interface CanopyTenancyRow {
  id: number;
  ref: string | null;
  property_id: number;
  property: string | null;
  tenant: string | null;
  unit: string | null;
  occupancy_status: CanopyOccupancyStatus | null;
  rent: number | null;
  rent_year: number | null;
  rent_status: CanopyRentStatus | null;
  start_date: string | null;
  end_date: string | null;
  next_due_date: string | null;
}

export interface CanopyEntryRow {
  id: number;
  kind: "revenue" | "expense";
  code: string;
  date: string;
  category: string | null;
  business_unit: string | null;
  description: string | null;
  amount: number;
  currency: string;
  /** Null for a dollar amount with no exchange rate. */
  naira: number | null;
  related_code: string | null;
  tenancy_id: number | null;
  property_id: number | null;
  property: string | null;
  sheet_row: number | null;
}

export interface CanopyJobRow {
  id: number;
  code: string;
  property_id: number | null;
  property: string | null;
  property_code: string | null;
  unit_code: string | null;
  issue: string;
  contractor: string | null;
  evidence: string | null;
  priority: CanopyRepairPriority | null;
  status: CanopyRepairStatus;
  is_open: boolean;
  reported_on: string;
  completed_on: string | null;
  days: number | null;
  actual_cost: number | null;
  sheet_row: number | null;
}

export type CanopyFigureRows = { total: number; next_offset: number | null } & (
  | { kind: "property"; rows: CanopyPropertySummary[] }
  | { kind: "unit"; rows: CanopyUnitRow[] }
  | { kind: "tenancy"; rows: CanopyTenancyRow[] }
  | { kind: "entry"; rows: CanopyEntryRow[] }
  | { kind: "job"; rows: CanopyJobRow[] }
);

export interface CanopyRepeatIssue {
  issue: string;
  property_id: number;
  property: string | null;
  unit_code: string | null;
  times: number;
  last_reported_on: string;
  jobs: CanopyJobRow[];
}

export interface CanopyReportScope {
  year: number;
  first_year: number;
  last_year: number;
  from: string;
  to: string;
  report_date: string;
  expiry_days: number;
  currency: string;
  updated_at: string | null;
}

export interface CanopyPortfolioReport extends CanopyReportScope {
  figures: CanopyFigures;
  properties: CanopyPropertyLine[];
  repeat_issues: CanopyRepeatIssue[];
  gaps: CanopyReportGap[];
  property_options: CanopyPropertySummary[];
}

export interface CanopyPhoto {
  id: number;
  caption: string | null;
  file_name: string;
  is_visible: boolean;
  url: string | null;
}

export interface CanopyPropertyReport extends CanopyReportScope {
  property: CanopyPropertySummary;
  figures: CanopyFigures;
  gaps: CanopyReportGap[];
  units: CanopyUnitRow[];
  tenancies: CanopyTenancyRow[];
  receipts: CanopyEntryRow[];
  expenses: CanopyEntryRow[];
  repairs: CanopyJobRow[];
  repair_count: number;
  repeat_issues: CanopyRepeatIssue[];
  photos: CanopyPhoto[];
}

export interface CanopyTenantProfile {
  id: number;
  ref: string | null;
  tenant: string | null;
  contacts: string | null;
  property: CanopyPropertySummary;
  unit: string | null;
  units: { code: string; label: string | null }[];
  occupancy_status: CanopyOccupancyStatus | null;
  has_ended: boolean;
  start_date: string | null;
  end_date: string | null;
  rent: number | null;
  rent_year: number | null;
  rent_period_start: string | null;
  next_due_date: string | null;
  rent_status: CanopyRentStatus | null;
  last_verified: string | null;
  verified_by: string | null;
  notes: string | null;
  receipts: { code: string; date: string; amount: number; currency: string; description: string | null }[];
  repairs: { code: string; issue: string; status: CanopyRepairStatus; reported_on: string; actual_cost: number | null }[];
  other_tenancies: { id: number; ref: string | null; property: string; unit: string | null }[];
  occupancy_history: { at: string; from: CanopyOccupancyStatus | null; to: CanopyOccupancyStatus | null }[];
}
