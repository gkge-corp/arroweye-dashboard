"use client";

import { formatDistanceToNow } from "date-fns";
import { OptionSelect } from "@/app/(dashboard)/chaser/_components/option-select";
import { Button } from "@/components/ui/button";
import type { ReportFiltersState } from "@/hooks/canopy/use-report-filters";
import { formatDate } from "@/lib/canopy/format";
import { OCCUPANCY_LABELS, RENT_STATUS_LABELS, REPAIR_STATUS_LABELS } from "@/lib/canopy/labels";
import type { CanopyPropertySummary, CanopyReportScope } from "@/types/canopy-reports";
import { DateRangeButton } from "./date-range-button";

const optionsOf = (all: string, labels: Record<string, string>) => [
  { value: "", label: all },
  ...Object.entries(labels).map(([value, label]) => ({ value, label })),
];

const { unclear: _unclear, ...REGISTER_OCCUPANCY } = OCCUPANCY_LABELS;
const OCCUPANCY_OPTIONS = optionsOf("Any occupancy", REGISTER_OCCUPANCY);
const RENT_OPTIONS = optionsOf("Any rent status", RENT_STATUS_LABELS);
const REPAIR_OPTIONS = optionsOf("Any repair status", REPAIR_STATUS_LABELS);

const selectClassName = "h-8 text-[13px] data-[size=default]:h-8 sm:w-40";

interface ReportToolbarProps {
  state: ReportFiltersState;
  scope: CanopyReportScope;
  /** Left out on a page that's about one property. */
  properties?: CanopyPropertySummary[];
}

/** The filters, then the period, currency and freshness of what's below them. */
export function ReportToolbar({ state, scope, properties }: ReportToolbarProps) {
  const { filters, set } = state;
  const years = Array.from({ length: scope.last_year - scope.first_year + 1 }, (_, index) => String(scope.first_year + index));

  return (
    <div className="space-y-3">
      <div role="group" aria-label="Report filters" className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap">
        <OptionSelect
          aria-label="Report year"
          value={String(scope.year)}
          onChange={state.setYear}
          options={years.map((year) => ({ value: year, label: year }))}
          className={`${selectClassName} sm:w-24`}
        />
        <DateRangeButton from={filters.from} to={filters.to} onApply={state.setDates} onClear={() => set({ from: "", to: "" })} />
        {properties && (
          <OptionSelect
            aria-label="Property"
            value={filters.property ?? ""}
            onChange={(property) => set({ property })}
            options={[{ value: "", label: "All properties" }, ...properties.map(({ id, name }) => ({ value: String(id), label: name }))]}
            className={`${selectClassName} sm:w-48`}
          />
        )}
        <OptionSelect aria-label="Occupancy" value={filters.occupancy ?? ""} onChange={(occupancy) => set({ occupancy })} options={OCCUPANCY_OPTIONS} className={selectClassName} />
        <OptionSelect aria-label="Rent status" value={filters.rent_status ?? ""} onChange={(rent_status) => set({ rent_status })} options={RENT_OPTIONS} className={selectClassName} />
        <OptionSelect
          aria-label="Repair status"
          value={filters.maintenance_status ?? ""}
          onChange={(maintenance_status) => set({ maintenance_status })}
          options={REPAIR_OPTIONS}
          className={selectClassName}
        />
        {state.isNarrowed && (
          <Button variant="ghost" className="h-8 px-3 text-[13px]" onClick={state.clear}>
            Clear filters
          </Button>
        )}
      </div>
      <p className="text-[13px] text-zinc-500 dark:text-zinc-400">
        {formatDate(scope.from)} – {formatDate(scope.to)} · Units and leases as of {formatDate(scope.report_date)} · Naira ({scope.currency}) ·{" "}
        {scope.updated_at ? `Updated ${formatDistanceToNow(new Date(scope.updated_at), { addSuffix: true })}` : "Waiting for the first full sync"}
      </p>
    </div>
  );
}
