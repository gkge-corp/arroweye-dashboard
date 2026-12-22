"use client";

import { formatDistanceToNow } from "date-fns";
import { CircleCheck, Clock, ExternalLink, RefreshCw, Sheet, Users, type LucideIcon } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import type { SheetsState } from "@/hooks/chaser/use-sheets";
import { cn } from "@/lib/utils";
import type { SheetProject } from "@/types/chaser";
import { ConfirmDialog } from "../../_components/confirm-dialog";
import { panelCardClassName, panelClassName, panelIconClassName } from "../../_components/field-classes";
import { SyncIssueRow } from "./sync-issue-row";

const syncedLabel = (at: string | null) => (at ? `Synced ${formatDistanceToNow(new Date(at), { addSuffix: true })}` : "Not synced yet");

interface SheetCardProps {
  icon: LucideIcon;
  title: string;
  subtitle: string;
  sheetUrl: string;
  syncedAt: string | null;
  action: React.ReactNode;
  className?: string;
  children: React.ReactNode;
}

function SheetCard({ icon: Icon, title, subtitle, sheetUrl, syncedAt, action, className, children }: SheetCardProps) {
  return (
    <li className={cn(panelCardClassName, "border-zinc-200 dark:border-zinc-700", className)}>
      <div className={panelClassName}>
        <div className="flex items-center gap-3">
          <span className={panelIconClassName}>
            <Icon className="size-5" />
          </span>
          <div className="min-w-0 flex-1">
            <p className="truncate text-[15px] font-medium leading-tight text-zinc-950 dark:text-zinc-50">{title}</p>
            <p className="mt-0.5 truncate text-[12px] text-zinc-500">{subtitle}</p>
          </div>
          <Button asChild variant="ghost" size="icon-lg" className="-mr-1.5 self-start text-zinc-500">
            <a href={sheetUrl} target="_blank" rel="noopener noreferrer" aria-label={`Open the sheet for ${title}`} title="Open sheet">
              <ExternalLink />
            </a>
          </Button>
        </div>
        {children}
      </div>
      <div className="flex items-center justify-between gap-2 px-4 py-2.5">
        <span className="min-w-0 truncate text-[12px] text-zinc-500">{syncedLabel(syncedAt)}</span>
        {action}
      </div>
    </li>
  );
}

function SyncState({ project }: { project: SheetProject }) {
  const isSynced = Boolean(project.last_synced_at);
  const waiting = project.invitation?.status === "draft" ? "Syncs once the invitation is scheduled" : "Waiting for the first sync";
  return (
    <p className="flex items-center gap-1.5 text-[13px] text-zinc-600 dark:text-zinc-400">
      {isSynced ? <CircleCheck className="size-4 text-brand-500" /> : <Clock className="size-4 text-zinc-400" />}
      {isSynced ? "In step with the sheet" : waiting}
    </p>
  );
}

/** A guest sheet: Chaser reads new guests and ticks RSVPs on its own, so there's nothing to resolve here. */
export function GuestSheetCard({ project }: { project: SheetProject }) {
  const invitation = project.invitation!;
  return (
    <SheetCard
      icon={Users}
      title={invitation.title}
      subtitle={`Guest sheet · ${project.title}`}
      sheetUrl={project.sheet_url}
      syncedAt={project.last_synced_at}
      action={
        <Button asChild variant="outline" size="default">
          <Link href={`/chaser/invitations/${invitation.id}`}>Open invitation</Link>
        </Button>
      }
    >
      {project.sync_error ? <p className="text-[13px] text-amber-700 dark:text-amber-400">{project.sync_error}</p> : <SyncState project={project} />}
    </SheetCard>
  );
}

/** A project's task sheet. It takes the full row when there are differences to sort out. */
export function ProjectSheetCard({ project, sheets }: { project: SheetProject; sheets: SheetsState }) {
  const isSyncing = sheets.syncingId === project.id;
  const isDisconnecting = sheets.disconnectingId === project.id;
  const hasIssues = project.issues.length > 0;

  return (
    <SheetCard
      icon={Sheet}
      title={project.title}
      subtitle="Task sheet"
      sheetUrl={project.sheet_url}
      syncedAt={project.last_synced_at}
      className={hasIssues ? "col-span-full" : undefined}
      action={
        <div className="flex gap-1">
          {project.can_disconnect && (
            <ConfirmDialog
              title={`Remove the sheet for ${project.title}?`}
              description="The project's tasks, meetings and follow-ups in Chaser are deleted too, and can't be brought back. Nothing in the Google Sheet is deleted. You can connect another sheet after."
              confirmLabel="Remove sheet"
              isDestructive
              onConfirm={() => sheets.disconnect(project.id)}
            >
              <Button variant="ghost" size="default" disabled={isDisconnecting || isSyncing}>
                {isDisconnecting ? "Removing…" : "Remove"}
              </Button>
            </ConfirmDialog>
          )}
          <Button variant="outline" size="default" disabled={isSyncing || isDisconnecting} onClick={() => sheets.sync(project.id)}>
            <RefreshCw className={cn(isSyncing && "animate-spin")} />
            {isSyncing ? "Syncing…" : "Sync now"}
          </Button>
        </div>
      }
    >
      {hasIssues ? (
        <ul className="space-y-1.5">
          {project.issues.map((issue) => (
            <SyncIssueRow
              key={issue.id}
              issue={issue}
              isResolving={sheets.resolvingId === issue.id}
              onResolve={(keep) => sheets.resolve(issue.id, keep)}
            />
          ))}
        </ul>
      ) : (
        <SyncState project={project} />
      )}
    </SheetCard>
  );
}
