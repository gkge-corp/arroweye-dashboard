import { countOf, formatNaira } from "@/lib/canopy/format";
import { PRIORITY_LABELS } from "@/lib/canopy/labels";
import type { CanopyRepairFigures } from "@/types/canopy-reports";
import { FigureTile, type OpenFigure } from "./figure-tile";
import { RepairStatusBars } from "./repair-status-bars";
import { ReportSection } from "./report-section";

interface RepairsSectionProps {
  /** Null until the maintenance log is connected. */
  repairs: CanopyRepairFigures | null;
  status?: string;
  onStatus: (status: string) => void;
  onOpen: OpenFigure;
}

const days = (value: number | null) => (value === null ? null : countOf(value, "day"));

function Priorities({ counts }: { counts: CanopyRepairFigures["open_by_priority"] }) {
  const priorities = (Object.keys(PRIORITY_LABELS) as (keyof typeof PRIORITY_LABELS)[]).filter((priority) => counts[priority]);
  if (!priorities.length) return <p className="text-[13px] text-zinc-500">Nothing is open.</p>;
  return (
    <dl className="space-y-1 text-[13px]">
      {priorities.map((priority) => (
        <div key={priority} className="flex justify-between py-1.5">
          <dt>{PRIORITY_LABELS[priority]}</dt>
          <dd className="font-medium tabular-nums">{counts[priority]}</dd>
        </div>
      ))}
    </dl>
  );
}

export function RepairsSection({ repairs, status, onStatus, onOpen }: RepairsSectionProps) {
  if (!repairs) {
    return (
      <ReportSection title="Maintenance and operations">
        <p className="rounded-xl bg-zinc-50 p-4 text-[13px] text-zinc-500 dark:bg-zinc-900">Repairs appear here once the maintenance log is connected.</p>
      </ReportSection>
    );
  }

  return (
    <ReportSection title="Maintenance and operations" description="Repair spend comes from the maintenance log and isn't part of operating expenses.">
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <FigureTile
          label="Open repairs"
          value={repairs.open}
          hint={`Of ${countOf(repairs.total, "job")}`}
          figure="open_repairs"
          onOpen={onOpen}
          aside={repairs.open_from_earlier ? { figure: "earlier_open_repairs", text: `${repairs.open_from_earlier} more from before this period` } : undefined}
        />
        <FigureTile label="Repair spend" value={formatNaira(repairs.spend)} figure="repair_spend" onOpen={onOpen} />
        <FigureTile
          label="Average time open"
          value={days(repairs.average_open_days)}
          hint={repairs.oldest_open_days === null ? "Nothing is open." : `Oldest: ${days(repairs.oldest_open_days)}`}
          figure="open_repairs"
          onOpen={onOpen}
        />
        <FigureTile
          label="Average time to finish"
          value={days(repairs.average_turnaround_days)}
          hint={repairs.completed ? countOf(repairs.completed, "finished job") : "No finished jobs with dates yet."}
          figure="completed_repairs"
          onOpen={onOpen}
        />
      </div>
      {repairs.total > 0 && (
        <div className="grid gap-3 lg:grid-cols-3">
          <div className="rounded-xl border border-zinc-200 p-4 lg:col-span-2 dark:border-zinc-800">
            <h3 className="mb-2 px-2 text-[14px] font-medium">Repairs by status</h3>
            <RepairStatusBars counts={repairs.by_status} selected={status} onSelect={onStatus} />
          </div>
          <div className="rounded-xl border border-zinc-200 p-4 dark:border-zinc-800">
            <h3 className="mb-2 text-[14px] font-medium">Open repairs by priority</h3>
            <Priorities counts={repairs.open_by_priority} />
          </div>
        </div>
      )}
    </ReportSection>
  );
}
