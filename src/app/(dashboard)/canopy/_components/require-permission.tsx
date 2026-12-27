"use client";

import { useCanopyAccess } from "@/hooks/canopy/use-canopy-access";
import type { CanopyPermission } from "@/types/canopy";
import { EmptyState } from "./empty-state";

/** Shows a Canopy section only to roles that may use it. The API enforces the same rule. */
export function RequirePermission({ permission, children }: { permission: CanopyPermission; children: React.ReactNode }) {
  const { can } = useCanopyAccess();
  if (can(permission)) return <>{children}</>;
  return <EmptyState title="Admins only" description="Ask a Canopy admin if you need something changed here." />;
}
