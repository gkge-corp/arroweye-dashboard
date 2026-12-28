export const CANOPY_ROLES = ["admin", "property_manager", "finance", "maintenance", "viewer"] as const;
export type CanopyRole = (typeof CANOPY_ROLES)[number];

export type CanopyPermission =
  | "members.manage"
  | "register.manage"
  | "properties.edit"
  | "tenancies.view"
  | "tenancies.edit"
  | "charges.edit"
  | "payments.record"
  | "payments.reconcile"
  | "expenses.submit"
  | "expenses.approve"
  | "repairs.edit"
  | "repairs.approve"
  | "reports.view";

export interface CanopyAccess {
  organization_id: number;
  organization_name: string;
  role: CanopyRole;
  permissions: CanopyPermission[];
}

export interface CanopyMe {
  access: CanopyAccess | null;
}

export interface CanopyMember {
  user_id: string;
  name: string;
  email: string;
  role: CanopyRole;
  added_at: string;
  is_you: boolean;
}

export interface CanopyMemberList {
  roles: CanopyRole[];
  members: CanopyMember[];
}

export const CANOPY_ROLE_LABELS: Record<CanopyRole, string> = {
  admin: "Admin",
  property_manager: "Property manager",
  finance: "Finance",
  maintenance: "Maintenance",
  viewer: "View only",
};

export const CANOPY_ROLE_DESCRIPTIONS: Record<CanopyRole, string> = {
  admin: "Everything, including who has access",
  property_manager: "Their assigned properties, tenants, leases and repairs",
  finance: "Rent, payments, receipts, expenses and reports",
  maintenance: "Repairs, inspections and contractors",
  viewer: "Dashboards and reports, no changes",
};

/** The sheet an issue was found in. Canopy writes only to the register. */
export type CanopyIssueSource = "register" | "maintenance" | "revenue" | "expense";

export type CanopyRegisterIssueKind = "error" | "conflict" | "missing" | "duplicate" | "invalid" | "unmatched" | "mismatch";

export interface CanopyRegisterDifference {
  column: string;
  sheet: string | number;
  canopy: string | number;
}

export interface CanopyRegisterIssue {
  id: number;
  source: CanopyIssueSource;
  kind: CanopyRegisterIssueKind;
  message: string;
  sheet_row: number | null;
  column: string | null;
  sheet_value: string | null;
  tenant: string | null;
  property: string | null;
  differences: CanopyRegisterDifference[];
}

/** The register's columns, as edited in the tenancies table. */
export interface CanopyTenancyFields {
  property: string;
  unit: string | null;
  unit_ids: string | null;
  /** Null while the units are vacant. */
  tenant: string | null;
  contacts: string | null;
  occupancy_status: string | null;
  start_date: string | null;
  end_date: string | null;
  rent_period_start: string | null;
  next_due_date: string | null;
  rent: number | null;
  rent_status: string | null;
  rent_year: number | null;
  last_verified: string | null;
  verified_by: string | null;
  notes: string | null;
}

export interface CanopyTenancy extends CanopyTenancyFields {
  id: number;
  /** Occupancy ID, e.g. "OCC-001". Null until a tenancy added here first syncs. */
  ref: string | null;
  status: string;
  /** Details still needed, e.g. "Lease start". */
  missing: string[];
}

export interface CanopyTenancyList {
  tenancies: CanopyTenancy[];
  properties: string[];
  rent_statuses: { value: string; label: string }[];
  occupancy_statuses: { value: string; label: string }[];
  is_register_connected: boolean;
}

export type CanopyNewTenancy = Pick<CanopyTenancyFields, "property"> & Partial<CanopyTenancyFields>;

export interface CanopyRegisterStatus {
  register: { spreadsheet_url: string; last_synced_at: string | null } | null;
  /** The maintenance log and Investor workbook tabs, which Canopy only reads. */
  sources: { source: Exclude<CanopyIssueSource, "register">; spreadsheet_url: string; last_synced_at: string | null }[];
  share_with: string | null;
  tenancy_count: number;
  issues: CanopyRegisterIssue[];
}

export interface CanopyRegisterSync {
  added: number;
  updated: number;
  written: number;
  failed: boolean;
}

export type CanopyRegisterAfterSync = CanopyRegisterStatus & { sync: CanopyRegisterSync };

/** How to settle an issue: keep one side of a conflict, or restore or end a missing tenancy. */
export type CanopyRegisterChoice = "sheet" | "canopy" | "restore" | "end";
