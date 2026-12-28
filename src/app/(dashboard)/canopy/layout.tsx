import type { Metadata } from "next";
import { TenantPanelProvider } from "@/hooks/canopy/use-tenant-panel";
import { CanopyGate } from "./_components/canopy-gate";
import { CanopyHeader } from "./_components/canopy-header";
import { TenantPanel } from "./_components/tenant/tenant-panel";

export const metadata: Metadata = {
  title: "Canopy - Arroweye",
};

export default function CanopyLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <div className="space-y-6 p-4 pb-24 lg:p-[20px] lg:pb-24">
      <CanopyGate>
        <TenantPanelProvider>
          <CanopyHeader />
          {children}
          <TenantPanel />
        </TenantPanelProvider>
      </CanopyGate>
    </div>
  );
}
