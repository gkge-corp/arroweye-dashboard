"use client";

import { formatDistanceToNow } from "date-fns";
import { CircleCheck, ExternalLink, RefreshCw, Sheet, Users } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { useSheets, type SheetsState } from "@/hooks/chaser/use-sheets";
import { cn } from "@/lib/utils";
import type { SheetProject } from "@/types/chaser";
import { SheetsListSkeleton } from "../../_components/chaser-skeletons";
import { SyncIssueRow } from "./sync-issue-row";

const syncedLabel = (at: string | null) => (at ? `Synced ${formatDistanceToNow(new Date(at), { addSuffix: true })}` : "Not synced yet");

/** A guest sheet: Chaser reads new guests and ticks RSVPs on its own, so there's nothing to resolve here. */
function GuestSheetCard({ project }: { project: SheetProject }) {
  const invitation = project.invitation!;
  return (
    <li className="space-y-3 rounded-xl bg-zinc-50 p-4 dark:bg-zinc-900">
      <div className="flex flex-wrap items-center gap-3">
        <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-sky-100 text-sky-700 dark:bg-sky-500/15 dark:text-sky-300">
          <Users className="size-4" />
        </span>
        <div className="min-w-0 flex-1">
          <p className="flex items-center gap-2 truncate text-[15px] font-medium">
            {invitation.title}
            <span className="rounded-full bg-sky-100 px-2 py-0.5 text-[11px] font-medium text-sky-700 dark:bg-sky-500/15 dark:text-sky-300">Guests</span>
          </p>
          <p className="text-[12px] text-zinc-500">
            {project.title} · {syncedLabel(project.last_synced_at)}
          </p>
        </div>
        <Button asChild variant="ghost" size="sm">
          <a href={project.sheet_url} target="_blank" rel="noopener noreferrer">
            Open sheet <ExternalLink />
          </a>
        </Button>
        <Button asChild variant="outline" size="sm">
          <Link href={`/chaser/invitations/${invitation.id}`}>Open invitation</Link>
        </Button>
      </div>
      {project.sync_error ? (
        <p className="text-[13px] text-amber-700 dark:text-amber-400">{project.sync_error}</p>
      ) : (
        <p className="flex items-center gap-1.5 text-[13px] text-emerald-700 dark:text-emerald-300">
          <CircleCheck className="size-4" /> In step with the sheet
        </p>
      )}
    </li>
  );
}

function ProjectSheetCard({ project, sheets }: { project: SheetProject; sheets: SheetsState }) {
  const isSyncing = sheets.syncingId === project.id;

  return (
    <li className="space-y-3 rounded-xl bg-zinc-50 p-4 dark:bg-zinc-900">
      <div className="flex flex-wrap items-center gap-3">
        <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300">
          <Sheet className="size-4" />
        </span>
        <div className="min-w-0 flex-1">
          <p className="truncate text-[15px] font-medium">{project.title}</p>
          <p className="text-[12px] text-zinc-500">{syncedLabel(project.last_synced_at)}</p>
        </div>
        <Button asChild variant="ghost" size="sm">
          <a href={project.sheet_url} target="_blank" rel="noopener noreferrer">
            Open sheet <ExternalLink />
          </a>
        </Button>
        <Button variant="outline" size="sm" disabled={isSyncing} onClick={() => sheets.sync(project.id)}>
          <RefreshCw className={cn(isSyncing && "animate-spin")} />
          {isSyncing ? "Syncing…" : "Sync now"}
        </Button>
      </div>

      {project.issues.length === 0 ? (
        <p className="flex items-center gap-1.5 text-[13px] text-emerald-700 dark:text-emerald-300">
          <CircleCheck className="size-4" /> In step with the sheet
        </p>
      ) : (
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
      )}
    </li>
  );
}

export function SheetsList() {
  const sheets = useSheets();

  if (sheets.isLoading) return <SheetsListSkeleton />;
  if (sheets.isError) return <p className="text-[14px] text-zinc-500">Project sheets could not be loaded.</p>;

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-[16px] font-semibold">Project sheets</h2>
        <p className="text-[13px] text-zinc-500">
          Edits made in a sheet come back into Chaser every 10 minutes. Anything Chaser can&apos;t apply on its own waits here. Guest
          sheets belong to event invitations.
        </p>
      </div>

      {sheets.projects.length === 0 ? (
        <div className="flex flex-col items-center gap-3 rounded-xl bg-zinc-50 px-6 py-14 text-center dark:bg-zinc-900">
          <p className="text-[15px] font-medium">No project sheets yet</p>
          <p className="max-w-sm text-[13px] text-zinc-500">Connect a sheet to a project you manage when you add a meeting.</p>
          <Button asChild variant="outline" size="lg" className="h-10 px-4">
            <Link href="/chaser/meetings/new">New meeting</Link>
          </Button>
        </div>
      ) : (
        <ul className="space-y-3">
          {sheets.projects.map((project) => (
            project.kind === "guests" ? (
              <GuestSheetCard key={`guests-${project.invitation?.id}`} project={project} />
            ) : (
              <ProjectSheetCard key={`tasks-${project.id}`} project={project} sheets={sheets} />
            )
          ))}
        </ul>
      )}
    </div>
  );
}
