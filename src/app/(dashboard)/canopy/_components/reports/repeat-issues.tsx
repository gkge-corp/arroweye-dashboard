import { ChevronDown } from "lucide-react";
import { countOf, formatDate } from "@/lib/canopy/format";
import type { CanopyRepeatIssue } from "@/types/canopy-reports";
import { ReportSection } from "./report-section";
import { JobRows } from "./report-rows";

/** Problems that keep coming back, each opening to its jobs. */
export function RepeatIssues({ issues, showProperty = true }: { issues: CanopyRepeatIssue[]; showProperty?: boolean }) {
  if (!issues.length) return null;
  return (
    <ReportSection title="Repeat issues" description="Jobs in the same property that describe the same kind of problem.">
      <ul className="space-y-2">
        {issues.map((issue) => (
          <li key={issue.jobs[0].id} className="rounded-xl bg-zinc-50 dark:bg-zinc-900">
            <details className="group">
              <summary className="flex cursor-pointer list-none items-center gap-3 rounded-xl px-4 py-3 outline-none focus-visible:ring-2 focus-visible:ring-brand-500/40 [&::-webkit-details-marker]:hidden">
                <span className="min-w-0 flex-1">
                  <span className="block text-[14px] font-medium break-words">{issue.issue}</span>
                  <span className="block text-[13px] text-zinc-500">
                    {[showProperty && issue.property, issue.unit_code, countOf(issue.times, "time"), `last ${formatDate(issue.last_reported_on)}`].filter(Boolean).join(" · ")}
                  </span>
                </span>
                <ChevronDown className="size-4 shrink-0 text-zinc-400 transition-transform group-open:rotate-180" />
              </summary>
              <div className="px-4 pb-2">
                <JobRows rows={issue.jobs} showProperty={false} />
              </div>
            </details>
          </li>
        ))}
      </ul>
    </ReportSection>
  );
}
