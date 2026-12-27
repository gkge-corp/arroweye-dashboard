"use client";

import { mdiHomeCityOutline } from "@mdi/js";
import MdiIcon from "@mdi/react";
import { useCanopyAccess } from "@/hooks/canopy/use-canopy-access";
import { EmptyState } from "./_components/empty-state";
import { TenanciesPanel } from "./_components/tenancies/tenancies-panel";

export default function CanopyPage() {
  const { can } = useCanopyAccess();
  if (can("tenancies.view")) return <TenanciesPanel />;

  return (
    <EmptyState
      icon={<MdiIcon path={mdiHomeCityOutline} className="size-6 text-zinc-400" />}
      title="Nothing to show yet"
      description="Repairs and reports appear here as they're set up for your role."
    />
  );
}
