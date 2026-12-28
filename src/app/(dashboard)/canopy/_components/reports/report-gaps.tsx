import { CircleAlert } from "lucide-react";
import type { CanopyReportGap } from "@/types/canopy-reports";
import type { OpenFigure } from "./figure-tile";
import { ReportSection } from "./report-section";

/** What's missing from the records behind the figures. */
export function ReportGaps({ gaps, onOpen }: { gaps: CanopyReportGap[]; onOpen: OpenFigure }) {
  if (!gaps.length) return null;
  return (
    <ReportSection title="Gaps in the records" description="Shown as they are. Canopy doesn't fill them in.">
      <ul className="space-y-2 rounded-xl bg-zinc-50 p-4 dark:bg-zinc-900">
        {gaps.map(({ message, figure }) => (
          <li key={message} className="flex items-start gap-2 text-[13px]">
            <CircleAlert className="mt-0.5 size-4 shrink-0 text-amber-600 dark:text-amber-400" />
            <span className="min-w-0">
              {message}{" "}
              {figure && (
                <button
                  type="button"
                  aria-label={`Show the rows: ${message}`}
                  onClick={() => onOpen(figure)}
                  className="rounded-sm font-medium underline underline-offset-2 outline-none focus-visible:ring-2 focus-visible:ring-brand-500/40"
                >
                  Show
                </button>
              )}
            </span>
          </li>
        ))}
      </ul>
    </ReportSection>
  );
}
