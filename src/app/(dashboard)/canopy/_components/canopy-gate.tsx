"use client";

import { useCanopyAccess } from "@/hooks/canopy/use-canopy-access";
import { CanopySkeleton } from "./canopy-skeletons";

/** Shows Canopy pages only to people with a Canopy role. */
export function CanopyGate({ children }: { children: React.ReactNode }) {
  const { access, isLoading, isError } = useCanopyAccess();

  if (isLoading) return <CanopySkeleton />;

  if (isError || !access) {
    return (
      <div className="mx-auto max-w-md py-16 text-center">
        <h1 className="text-[18px] font-semibold text-zinc-900 dark:text-zinc-100">No access to Canopy</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          {isError
            ? "Couldn't check your access. Refresh to try again."
            : "Ask a Canopy admin to add you, then refresh this page."}
        </p>
      </div>
    );
  }

  return <>{children}</>;
}
