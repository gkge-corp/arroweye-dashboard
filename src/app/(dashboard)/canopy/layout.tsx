import type { Metadata } from "next";
import { CanopyGate } from "./_components/canopy-gate";
import { CanopyHeader } from "./_components/canopy-header";

export const metadata: Metadata = {
  title: "Canopy - Arroweye",
};

export default function CanopyLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <div className="space-y-6 p-4 pb-24 lg:p-[20px] lg:pb-24">
      <CanopyGate>
        <CanopyHeader />
        {children}
      </CanopyGate>
    </div>
  );
}
