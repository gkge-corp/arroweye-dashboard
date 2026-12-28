import { Suspense } from "react";
import { ReportSkeleton } from "./_components/canopy-skeletons";
import { PortfolioPanel } from "./_components/portfolio/portfolio-panel";
import { RequirePermission } from "./_components/require-permission";

export default function CanopyPage() {
  return (
    <RequirePermission permission="reports.view">
      <Suspense fallback={<ReportSkeleton />}>
        <PortfolioPanel />
      </Suspense>
    </RequirePermission>
  );
}
