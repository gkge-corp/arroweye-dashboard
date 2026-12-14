import { cn } from "@/lib/utils";
import type { InvitationStatus } from "@/types/chaser-invitations";

const STYLES: Record<InvitationStatus, { label: string; className: string }> = {
  draft: { label: "Draft", className: "bg-zinc-100 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300" },
  scheduled: { label: "Scheduled", className: "bg-emerald-50 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300" },
  cancelled: { label: "Cancelled", className: "bg-red-50 text-red-700 dark:bg-red-950 dark:text-red-300" },
};

export function InvitationStatusBadge({ status }: { status: InvitationStatus }) {
  const style = STYLES[status];
  return <span className={cn("rounded-full px-2 py-0.5 text-[11px] font-medium", style.className)}>{style.label}</span>;
}
