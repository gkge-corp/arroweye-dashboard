"use client";

import { useFollowUps, type FollowUpFilter } from "@/hooks/chaser/use-follow-ups";
import { FollowUpsListSkeleton } from "../../_components/chaser-skeletons";
import { OptionSelect } from "../../_components/option-select";
import { FollowUpCard } from "./follow-up-card";

const FILTERS: { value: FollowUpFilter; label: string }[] = [
  { value: "open", label: "Active and paused" },
  { value: "resolved", label: "Resolved" },
  { value: "all", label: "All" },
];

export function FollowUpsList() {
  const state = useFollowUps();

  if (state.isLoading) return <FollowUpsListSkeleton />;
  if (state.isError) return <p className="text-[14px] text-zinc-500">Follow-ups could not be loaded.</p>;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="text-[16px] font-semibold">Follow-ups</h2>
          <p className="text-[13px] text-zinc-500">
            Tasks Chaser is reminding owners about. Owners answer from the email; you can pause, move or close any reminder.
          </p>
        </div>
        <div className="flex gap-2">
          <OptionSelect
            value={state.projectId}
            onChange={state.setProjectId}
            options={[{ value: "", label: "All projects" }, ...state.projects.map((project) => ({ value: String(project.id), label: project.title }))]}
            className="h-9 w-44 text-[13px]"
            aria-label="Project"
          />
          <OptionSelect
            value={state.filter}
            onChange={(value) => state.setFilter(value as FollowUpFilter)}
            options={FILTERS}
            className="h-9 w-44 text-[13px]"
            aria-label="Show"
          />
        </div>
      </div>

      {state.followUps.length === 0 ? (
        <div className="flex flex-col items-center gap-2 rounded-xl bg-zinc-50 px-6 py-14 text-center dark:bg-zinc-900">
          <p className="text-[15px] font-medium">{state.total === 0 ? "No follow-ups yet" : "Nothing matches these filters"}</p>
          <p className="max-w-sm text-[13px] text-zinc-500">
            {state.total === 0
              ? "Once an automation emails a task owner, the reminder shows up here."
              : "Try another project or show all follow-ups."}
          </p>
        </div>
      ) : (
        <ul className="space-y-3">
          {state.followUps.map((followUp) => (
            <FollowUpCard
              key={followUp.task.task_id}
              followUp={followUp}
              isBusy={state.busyTaskId === followUp.task.task_id}
              onAct={(action, date) => state.act(followUp.task.task_id, action, date)}
            />
          ))}
        </ul>
      )}
    </div>
  );
}
