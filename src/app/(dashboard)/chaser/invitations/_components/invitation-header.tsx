import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import type { InvitationStatus } from "@/types/chaser-invitations";
import { InvitationStatusBadge } from "./invitation-status-badge";

interface InvitationHeaderProps {
  backHref: string;
  backLabel: string;
  title: string;
  subtitle?: string;
  status: InvitationStatus;
  /** Buttons on the right. */
  children?: React.ReactNode;
}

export function InvitationHeader({ backHref, backLabel, title, subtitle, status, children }: InvitationHeaderProps) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div className="flex min-w-0 items-center gap-3">
        <Link href={backHref} aria-label={backLabel} className="rounded-md p-1 text-zinc-500 hover:bg-zinc-100 dark:hover:bg-zinc-800">
          <ArrowLeft className="size-4" />
        </Link>
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <h2 className="truncate text-[16px] font-semibold">{title}</h2>
            <InvitationStatusBadge status={status} />
          </div>
          {subtitle && <p className="truncate text-[12px] text-zinc-500">{subtitle}</p>}
        </div>
      </div>
      <div className="flex flex-wrap items-center gap-2">{children}</div>
    </div>
  );
}
