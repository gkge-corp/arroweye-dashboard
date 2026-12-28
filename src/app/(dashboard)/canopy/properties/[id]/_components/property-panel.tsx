"use client";

import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { useCanopyProperty } from "@/hooks/canopy/use-canopy-reports";
import { useOpenFigure } from "@/hooks/canopy/use-figure-rows";
import { useReportFilters } from "@/hooks/canopy/use-report-filters";
import { countOf, describeProperty } from "@/lib/canopy/format";
import { cn } from "@/lib/utils";
import type { CanopyPropertyReport } from "@/types/canopy-reports";
import { ReportSkeleton } from "../../../_components/canopy-skeletons";
import { EmptyState } from "../../../_components/empty-state";
import { FigureSheet } from "../../../_components/reports/figure-sheet";
import { FinancialSection } from "../../../_components/reports/financial-section";
import { OverviewSection } from "../../../_components/reports/overview-section";
import { RepairsSection } from "../../../_components/reports/repairs-section";
import { RepeatIssues } from "../../../_components/reports/repeat-issues";
import { ReportGaps } from "../../../_components/reports/report-gaps";
import { EntryRows, JobRows, TenancyRows, UnitRows } from "../../../_components/reports/report-rows";
import { ReportSection } from "../../../_components/reports/report-section";
import { ReportToolbar } from "../../../_components/reports/report-toolbar";
import { ExpandableRows } from "./expandable-rows";
import { PhotoGallery } from "./photo-gallery";

function PropertyRecords({ report }: { report: CanopyPropertyReport }) {
  return (
    <>
      <div className="grid gap-8 lg:grid-cols-2">
        <ReportSection title="Tenancies" description={`${countOf(report.tenancies.length, "tenancy", "tenancies")} for rent year ${report.year}`}>
          <ExpandableRows rows={report.tenancies} empty="No tenancies for this year and these filters.">
            {(rows) => <TenancyRows rows={rows} showProperty={false} />}
          </ExpandableRows>
        </ReportSection>
        <ReportSection title="Units" description={countOf(report.units.length, "unit")}>
          <ExpandableRows rows={report.units} empty="No units with an ID for these filters.">
            {(rows) => <UnitRows rows={rows} showProperty={false} />}
          </ExpandableRows>
        </ReportSection>
        <ReportSection title="Rent receipts" description="Rent received in this period.">
          <ExpandableRows rows={report.receipts} empty="No receipts recorded in this period.">
            {(rows) => <EntryRows rows={rows} showProperty={false} />}
          </ExpandableRows>
        </ReportSection>
        <ReportSection title="Expenses" description="Operating expenses in this period.">
          <ExpandableRows rows={report.expenses} empty="No expenses recorded in this period.">
            {(rows) => <EntryRows rows={rows} showProperty={false} />}
          </ExpandableRows>
        </ReportSection>
      </div>
      <ReportSection
        title="Repair history"
        description={report.repair_count > report.repairs.length ? `The newest ${report.repairs.length} of ${report.repair_count} jobs, from every year.` : "Every job on record, from every year."}
      >
        <ExpandableRows rows={report.repairs} empty="No repairs on record.">
          {(rows) => <JobRows rows={rows} showProperty={false} />}
        </ExpandableRows>
      </ReportSection>
    </>
  );
}

export function PropertyPanel({ propertyId }: { propertyId: number }) {
  const state = useReportFilters();
  const { data: report, isLoadingError, isPlaceholderData } = useCanopyProperty(propertyId, state.filters);
  const openFigure = useOpenFigure();

  const back = (
    <Link href={state.portfolioHref} className="inline-flex items-center gap-1.5 text-[13px] text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100">
      <ArrowLeft className="size-4" /> Portfolio
    </Link>
  );

  if (isLoadingError) {
    return (
      <div className="space-y-4">
        {back}
        <EmptyState title="Couldn't open this property" description="It may have been removed, or it isn't assigned to you." />
      </div>
    );
  }
  if (!report) return <ReportSkeleton />;

  const { property, figures } = report;
  return (
    <>
      <div className="space-y-2">
        {back}
        <h2 className="text-[20px] leading-tight font-semibold tracking-[-0.02em]">{property.name}</h2>
        <p className="text-[13px] text-zinc-500">{describeProperty(property)}</p>
      </div>
      <PhotoGallery propertyId={propertyId} photos={report.photos} />
      <ReportToolbar state={state} scope={report} />
      <div aria-busy={isPlaceholderData} className={cn("space-y-8 transition-opacity", isPlaceholderData && "opacity-60")}>
        <FinancialSection figures={figures} year={report.year} onOpen={openFigure.open} />
        <OverviewSection
          title="Units and leases"
          figures={figures}
          expiryDays={report.expiry_days}
          onExpiryDays={(expiry_days) => state.set({ expiry_days })}
          onOpen={openFigure.open}
        />
        <RepairsSection
          repairs={figures.repairs}
          status={state.filters.maintenance_status}
          onStatus={(maintenance_status) => state.set({ maintenance_status })}
          onOpen={openFigure.open}
        />
        <RepeatIssues issues={report.repeat_issues} showProperty={false} />
        <PropertyRecords report={report} />
        <ReportGaps gaps={report.gaps} onOpen={openFigure.open} />
      </div>
      <FigureSheet state={openFigure} filters={{ ...state.filters, property: String(propertyId) }} />
    </>
  );
}
