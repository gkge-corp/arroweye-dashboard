"use client";

import { useQuery } from "@tanstack/react-query";
import { createContext, useContext, useState } from "react";
import { getCanopyTenant } from "@/services/api/canopy-reports";
import { useCanopyAccess } from "./use-canopy-access";

// Kept apart so that opening a tenant doesn't redraw every name that could open one.
const OpenTenantContext = createContext<number | null>(null);
const ShowTenantContext = createContext<((tenancyId: number | null) => void) | null>(null);

/** Lets any tenant's name in Canopy open their panel. */
export function TenantPanelProvider({ children }: { children: React.ReactNode }) {
  const [tenancyId, show] = useState<number | null>(null);
  return (
    <ShowTenantContext.Provider value={show}>
      <OpenTenantContext.Provider value={tenancyId}>{children}</OpenTenantContext.Provider>
    </ShowTenantContext.Provider>
  );
}

function useShowTenant() {
  const show = useContext(ShowTenantContext);
  if (!show) throw new Error("The tenant panel needs a TenantPanelProvider.");
  return show;
}

/** For anything that opens a tenant. */
export function useTenantPanel() {
  const open: (tenancyId: number) => void = useShowTenant();
  const { can } = useCanopyAccess();
  return { open, canOpen: can("tenancies.view") };
}

/** For the panel itself. */
export function useOpenTenant() {
  const show = useShowTenant();
  return { tenancyId: useContext(OpenTenantContext), close: () => show(null) };
}

export function useTenantProfile(tenancyId: number) {
  return useQuery({ queryKey: ["canopy", "tenant", tenancyId], queryFn: () => getCanopyTenant(tenancyId) });
}
