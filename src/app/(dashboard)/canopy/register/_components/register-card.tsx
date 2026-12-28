"use client";

import { formatDistanceToNow } from "date-fns";
import { CircleAlert, CircleCheck, Clock, ExternalLink, RefreshCw, Sheet } from "lucide-react";
import { ConfirmDialog } from "@/app/(dashboard)/chaser/_components/confirm-dialog";
import { panelCardClassName, panelClassName, panelIconClassName } from "@/app/(dashboard)/chaser/_components/field-classes";
import { Button } from "@/components/ui/button";
import type { CanopyRegisterState } from "@/hooks/canopy/use-canopy-register";
import { cn } from "@/lib/utils";
import type { CanopyRegisterStatus } from "@/types/canopy";

function syncState({ register, issues }: CanopyRegisterStatus) {
  const failures = issues.filter((issue) => issue.kind === "error");
  if (failures.length) {
    return { icon: CircleAlert, tone: "text-red-600 dark:text-red-400", text: failures.map((issue) => issue.message).join(" ") };
  }
  if (!register?.last_synced_at) return { icon: Clock, tone: "text-zinc-400", text: "Waiting for the first sync" };
  if (issues.length) return { icon: CircleAlert, tone: "text-amber-600 dark:text-amber-400", text: `${issues.length} to sort out` };
  return { icon: CircleCheck, tone: "text-brand-500", text: "In step with the sheet" };
}

interface RegisterCardProps {
  state: CanopyRegisterState;
  status: CanopyRegisterStatus;
  register: NonNullable<CanopyRegisterStatus["register"]>;
}

export function RegisterCard({ state, status, register }: RegisterCardProps) {
  const { icon: StateIcon, tone, text } = syncState(status);

  return (
    <section aria-label="Connected sheet" className={cn(panelCardClassName, "border-zinc-200 dark:border-zinc-700")}>
      <div className={panelClassName}>
        <div className="flex items-center gap-3">
          <span className={panelIconClassName}>
            <Sheet className="size-5" />
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-[15px] font-medium leading-tight text-zinc-950 dark:text-zinc-50">
              {status.tenancy_count} current {status.tenancy_count === 1 ? "tenancy" : "tenancies"}
            </p>
            <p className="mt-0.5 flex items-start gap-1.5 text-[13px] text-zinc-600 dark:text-zinc-400">
              <StateIcon className={cn("mt-0.5 size-4 shrink-0", tone)} />
              <span className="min-w-0 break-words">{text}</span>
            </p>
          </div>
          <Button asChild variant="outline" size="lg" className="self-start">
            <a href={register.spreadsheet_url} target="_blank" rel="noopener noreferrer">
              Open sheet <ExternalLink />
            </a>
          </Button>
        </div>
      </div>
      <div className="flex items-center justify-between gap-2 px-4 py-2.5">
        <span className="min-w-0 truncate text-[12px] text-zinc-500">
          {register.last_synced_at ? `Synced ${formatDistanceToNow(new Date(register.last_synced_at), { addSuffix: true })}` : "Not synced yet"}
        </span>
        <div className="flex gap-1">
          <ConfirmDialog
            title="Disconnect the register?"
            description="Canopy stops syncing with the sheet. Tenancies already in Canopy stay, and the sheet is left as it is."
            confirmLabel="Disconnect"
            isDestructive
            onConfirm={state.disconnect}
          >
            <Button variant="ghost" disabled={state.isBusy}>
              {state.isDisconnecting ? "Disconnecting…" : "Disconnect"}
            </Button>
          </ConfirmDialog>
          <Button variant="outline" disabled={state.isBusy} onClick={state.sync}>
            <RefreshCw className={cn(state.isSyncing && "animate-spin")} />
            {state.isSyncing ? "Syncing…" : "Sync now"}
          </Button>
        </div>
      </div>
    </section>
  );
}
