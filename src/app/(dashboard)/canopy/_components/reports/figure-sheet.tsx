"use client";

import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { useFigureRows, type useOpenFigure } from "@/hooks/canopy/use-figure-rows";
import { countOf } from "@/lib/canopy/format";
import { FIGURE_LABELS } from "@/lib/canopy/labels";
import type { CanopyFigure, CanopyReportFilters } from "@/types/canopy-reports";
import { RowsSkeleton, TextSkeleton } from "../canopy-skeletons";
import { FigureRows } from "./report-rows";

function SourceRows({ figure, filters }: { figure: CanopyFigure; filters: CanopyReportFilters }) {
  const { pages, total, isLoading, isError, hasMore, isLoadingMore, showMore } = useFigureRows(figure, filters);

  if (isLoading) {
    return (
      <>
        <TextSkeleton className="w-14" />
        <RowsSkeleton />
      </>
    );
  }
  if (isError) return <p className="text-[14px] text-zinc-500">The rows could not be loaded. Close this and try again.</p>;
  if (!total) return <p className="text-[14px] text-zinc-500">No rows for this period and these filters.</p>;
  return (
    <>
      <p className="text-[13px] text-zinc-500 tabular-nums">{countOf(total, "row")}</p>
      {pages.map((page, index) => (
        <FigureRows key={index} page={page} showProperty={!filters.property} />
      ))}
      {hasMore && (
        <Button variant="outline" size="lg" className="mt-3 w-full" disabled={isLoadingMore} onClick={showMore}>
          {isLoadingMore ? "Loading…" : "Show more"}
        </Button>
      )}
    </>
  );
}

/** The rows a figure was added up from. */
export function FigureSheet({ state, filters }: { state: ReturnType<typeof useOpenFigure>; filters: CanopyReportFilters }) {
  const { figure, close } = state;
  return (
    <Sheet open={figure !== null} onOpenChange={(isOpen) => !isOpen && close()}>
      <SheetContent className="data-[side=right]:w-full data-[side=right]:sm:max-w-xl">
        {figure && (
          <>
            <SheetHeader className="pr-14 pb-3">
              <SheetTitle className="text-[16px] font-semibold">{FIGURE_LABELS[figure].title}</SheetTitle>
              <SheetDescription className="text-[13px]">{FIGURE_LABELS[figure].description}</SheetDescription>
            </SheetHeader>
            <div className="min-h-0 flex-1 overflow-y-auto px-6 pb-6">
              <SourceRows figure={figure} filters={filters} />
            </div>
          </>
        )}
      </SheetContent>
    </Sheet>
  );
}
