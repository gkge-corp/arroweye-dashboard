"use client";

import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/context/auth-session";
import { getCanopyMe } from "@/services/api/canopy";
import type { CanopyPermission } from "@/types/canopy";

const CANOPY_ME_KEY = ["canopy", "me"];

/** The signed-in user's Canopy role and permissions; access is null when they have none. */
export function useCanopyAccess() {
  const { isAuthenticated } = useAuth();
  const query = useQuery({
    queryKey: CANOPY_ME_KEY,
    queryFn: getCanopyMe,
    enabled: isAuthenticated,
    staleTime: 5 * 60_000,
  });
  const access = query.data?.access ?? null;
  const can = (permission: CanopyPermission) => access?.permissions.includes(permission) ?? false;

  return { access, can, isLoading: query.isLoading, isError: query.isLoadingError };
}
