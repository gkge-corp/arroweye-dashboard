import { REPAIR_STATUS_LABELS } from "@/lib/canopy/labels";
import { cn } from "@/lib/utils";
import type { CanopyRepairFigures, CanopyRepairStatus } from "@/types/canopy-reports";

interface RepairStatusBarsProps {
  counts: CanopyRepairFigures["by_status"];
  selected?: string;
  onSelect: (status: string) => void;
}

/** Repairs per status, in the order a job moves through them. Clicking one filters the page to it. */
export function RepairStatusBars({ counts, selected, onSelect }: RepairStatusBarsProps) {
  const statuses = (Object.keys(REPAIR_STATUS_LABELS) as CanopyRepairStatus[]).filter((status) => counts[status]);
  const most = Math.max(...statuses.map((status) => counts[status] ?? 0));

  return (
    <ul className="space-y-1">
      {statuses.map((status) => {
        const isSelected = selected === status;
        const label = REPAIR_STATUS_LABELS[status];
        return (
          <li key={status}>
            <button
              type="button"
              aria-pressed={isSelected}
              title={isSelected ? "Show every status" : `Show only ${label.toLowerCase()}`}
              onClick={() => onSelect(isSelected ? "" : status)}
              className={cn(
                "grid w-full grid-cols-[8.5rem_1fr_2rem] items-center gap-2 rounded-md px-2 py-1.5 text-left text-[13px] outline-none hover:bg-zinc-100 focus-visible:ring-2 focus-visible:ring-brand-500/40 dark:hover:bg-zinc-800",
                isSelected && "bg-zinc-100 dark:bg-zinc-800",
              )}
            >
              <span className="truncate">{label}</span>
              <span className="h-3">
                <span className="block h-full rounded-r-[4px] bg-brand-500" style={{ width: `${((counts[status] ?? 0) / most) * 100}%` }} />
              </span>
              <span className="text-right font-medium tabular-nums">{counts[status]}</span>
            </button>
          </li>
        );
      })}
    </ul>
  );
}
