"use client";

import { Button } from "@/components/ui/button";
import { useCanopyPortfolio } from "@/hooks/canopy/use-canopy-reports";
import { useOpenFigure } from "@/hooks/canopy/use-figure-rows";
import { useReportFilters } from "@/hooks/canopy/use-report-filters";
import { cn } from "@/lib/utils";
import { ReportSkeleton } from "../canopy-skeletons";
import { FigureSheet } from "../reports/figure-sheet";
import { FinancialSection } from "../reports/financial-section";
import { OverviewSection } from "../reports/overview-section";
import { RepairsSection } from "../reports/repairs-section";
import { RepeatIssues } from "../reports/repeat-issues";
import { ReportGaps } from "../reports/report-gaps";
import { ReportToolbar } from "../reports/report-toolbar";
import { NoTenancies } from "../tenancies/no-tenancies";
import { PropertyChart } from "./property-chart";
import { PropertyList } from "./property-list";

export function PortfolioPanel() {
  const state = useReportFilters();
  const { data: report, isLoadingError, isPlaceholderData } = useCanopyPortfolio(state.filters);
  const openFigure = useOpenFigure();

  if (isLoadingError) {
    return (
      <div className="space-y-3">
        <p className="text-[14px] text-zinc-500">The portfolio could not be loaded. Refresh to try again, or clear the filters.</p>
        <Button variant="outline" size="lg" onClick={state.clear}>
          Clear filters
        </Button>
      </div>
    );
  }
  if (!report) return <ReportSkeleton />;
  if (!report.property_options.length) return <NoTenancies />;

  const { figures } = report;
  return (
    <>
      <ReportToolbar state={state} scope={report} properties={report.property_options} />
      <div aria-busy={isPlaceholderData} className={cn("space-y-8 transition-opacity", isPlaceholderData && "opacity-60")}>
        <FinancialSection figures={figures} year={report.year} onOpen={openFigure.open}>
          <PropertyChart properties={report.properties} />
        </FinancialSection>
        <OverviewSection
          title="Portfolio overview"
          figures={figures}
          showProperties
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
        <RepeatIssues issues={report.repeat_issues} />
        <PropertyList properties={report.properties} hrefOf={state.propertyHref} />
        <ReportGaps gaps={report.gaps} onOpen={openFigure.open} />
      </div>
      <FigureSheet state={openFigure} filters={state.filters} />
    </>
  );
}
