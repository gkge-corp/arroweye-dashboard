"use client";

import { mdiHomeCityOutline } from "@mdi/js";
import MdiIcon from "@mdi/react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { useCanopyAccess } from "@/hooks/canopy/use-canopy-access";
import { EmptyState } from "../empty-state";

/** Shown until there are tenancies: admins bring in the register, others wait for theirs. */
export function NoTenancies({ action }: { action?: React.ReactNode }) {
  const { can } = useCanopyAccess();
  const icon = <MdiIcon path={mdiHomeCityOutline} className="size-6 text-zinc-400" />;

  if (!can("register.manage")) {
    return (
      <EmptyState
        icon={icon}
        title="No tenancies yet"
        description="They appear here once an admin connects the property register. Property managers see the properties assigned to them."
        action={action}
      />
    );
  }
  return (
    <EmptyState
      icon={icon}
      title="Start with the property register"
      description="Connect the register sheet and Canopy brings in its properties, units, tenants and tenancies."
      action={
        <div className="flex flex-wrap justify-center gap-2">
          <Button asChild size="lg" variant={action ? "outline" : "default"}>
            <Link href="/canopy/register">Connect the register</Link>
          </Button>
          {action}
        </div>
      }
    />
  );
}
