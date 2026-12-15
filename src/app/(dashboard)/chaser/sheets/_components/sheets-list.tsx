"use client";

import { useSheets } from "@/hooks/chaser/use-sheets";
import { SheetsListSkeleton } from "../../_components/chaser-skeletons";
import { ConnectSheetDialog } from "./connect-sheet-dialog";
import { GuestSheetCard, ProjectSheetCard } from "./sheet-card";

export function SheetsList() {
  const sheets = useSheets();

  if (sheets.isLoading) return <SheetsListSkeleton />;
  if (sheets.isError) return <p className="text-[14px] text-zinc-500">Project sheets could not be loaded.</p>;

  const projects = sheets.projects.toSorted((a, b) => Number(b.issues.length > 0) - Number(a.issues.length > 0));

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="text-[16px] font-semibold">Project sheets</h2>
          <p className="text-[13px] text-zinc-500">
            Edits made in a sheet come back into Chaser every 10 minutes. Anything Chaser can&apos;t apply on its own waits here. Guest
            sheets belong to event invitations.
          </p>
        </div>
        <ConnectSheetDialog />
      </div>

      {projects.length === 0 ? (
        <div className="flex flex-col items-center gap-3 rounded-xl bg-zinc-50 px-6 py-14 text-center dark:bg-zinc-900">
          <p className="text-[15px] font-medium">No project sheets yet</p>
          <p className="max-w-sm text-[13px] text-zinc-500">Connect a Google Sheet to a project you manage, and Chaser keeps its tasks there.</p>
        </div>
      ) : (
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {projects.map((project) => (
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
