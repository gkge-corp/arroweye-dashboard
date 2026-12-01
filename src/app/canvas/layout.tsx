import type { ReactNode } from "react";
import DashboardLayoutClient from "../(dashboard)/dashboard-layout-client";

export default function CanvasLayout({ children }: { children: ReactNode }) {
  return (
    <DashboardLayoutClient requireAuth={false}>{children}</DashboardLayoutClient>
  );
}
