import { Suspense } from "react";
import { ReportSkeleton } from "../../_components/canopy-skeletons";
import { RequirePermission } from "../../_components/require-permission";
import { PropertyPanel } from "./_components/property-panel";

export default async function CanopyPropertyPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return (
    <RequirePermission permission="reports.view">
      <Suspense fallback={<ReportSkeleton />}>
        <PropertyPanel propertyId={Number(id)} />
      </Suspense>
    </RequirePermission>
  );
}
