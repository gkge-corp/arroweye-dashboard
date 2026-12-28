import type { CanopyFigure, CanopyOccupancyStatus, CanopyRentStatus, CanopyRepairPriority, CanopyRepairStatus } from "@/types/canopy-reports";

export const OCCUPANCY_LABELS: Record<CanopyOccupancyStatus | "unclear", string> = {
  occupied: "Occupied",
  vacant: "Vacant",
  under_verification: "Under verification",
  unclear: "Unclear",
};

export const RENT_STATUS_LABELS: Record<CanopyRentStatus, string> = {
  paid: "Paid",
  part_paid: "Part paid",
  overdue: "Overdue",
  due_today: "Due today",
  not_yet_due: "Not yet due",
  schedule_needed: "Schedule needed",
};

export const REPAIR_STATUS_LABELS: Record<CanopyRepairStatus, string> = {
  reported: "Reported",
  awaiting_approval: "Awaiting approval",
  assigned: "Assigned",
  in_progress: "In progress",
  on_hold: "On hold",
  to_confirm: "To confirm",
  completed: "Completed",
  verified: "Verified",
  closed: "Closed",
};

export const PRIORITY_LABELS: Record<CanopyRepairPriority | "not_set", string> = {
  urgent: "Urgent",
  high: "High",
  medium: "Medium",
  low: "Low",
  not_set: "No priority",
};

/** Headings for the rows behind each figure. */
export const FIGURE_LABELS: Record<CanopyFigure, { title: string; description: string }> = {
  rent_collected: { title: "Rent collected", description: "Receipts dated in this period." },
  annual_rent: { title: "Annual rent", description: "The yearly rent on the register for this rent year." },
  operating_expenses: { title: "Operating expenses", description: "Property expenses dated in this period." },
  net_operating_income: { title: "Net operating income", description: "Rent collected less operating expenses." },
  paid_without_receipt: { title: "Marked Paid, no receipt", description: "The register says Paid, but no receipt is recorded for the tenancy." },
  units: { title: "Units", description: "Every unit with an ID on the register." },
  occupied_units: { title: "Occupied units", description: "By the register row in force on the report date." },
  vacant_units: { title: "Vacant units", description: "By the register row in force on the report date." },
  under_verification_units: { title: "Units under verification", description: "Left out of the occupancy rate." },
  unclear_units: { title: "Units with an unclear status", description: "No status, or rows that disagree. Left out of the occupancy rate." },
  occupancy_rate: { title: "Occupancy rate", description: "Occupied units out of occupied and vacant ones." },
  lease_expiries: { title: "Leases expiring", description: "Occupied tenancies whose lease ends in the window." },
  expired_leases: { title: "Expired leases", description: "Still marked Occupied after the lease ended." },
  tenancies_without_units: { title: "Tenancies without a Unit ID", description: "Their units can't be counted." },
  tenancies_without_rent: { title: "Tenancies without an annual rent", description: "They add nothing to the annual rent." },
  tenancies_without_expiry: { title: "Tenancies without a lease expiry", description: "They can't appear in lease expiries." },
  tenancies_without_year: { title: "Tenancies without a rent year", description: "Their rent isn't in any year's total." },
  unallocated_receipts: { title: "Receipts without a tenancy", description: "Counted in the total, under no property." },
  unallocated_expenses: { title: "Expenses without a property", description: "Counted in the total, under no property." },
  other_expenses: { title: "Expenses left out", description: "Property expenses that aren't assigned to Commercial Real Estate." },
  repairs: { title: "Repairs", description: "Every job recorded for this period." },
  open_repairs: { title: "Open repairs", description: "Jobs from this period that aren't finished." },
  earlier_open_repairs: { title: "Open from earlier", description: "Reported before this period and still not finished." },
  repair_spend: { title: "Repair spend", description: "Actual costs on the maintenance log." },
  completed_repairs: { title: "Finished repairs", description: "Jobs with both a report and a completion date." },
  unallocated_repairs: { title: "Repairs without a property", description: "Counted in the total, under no property." },
  repairs_without_dates: { title: "Finished without a completion date", description: "Left out of the average time to finish." },
  repairs_without_cost: { title: "Finished without a cost", description: "They add nothing to repair spend." },
};
