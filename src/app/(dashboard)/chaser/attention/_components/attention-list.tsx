"use client";

import { CircleCheck } from "lucide-react";
import { useAttention } from "@/hooks/chaser/use-attention";
import { AttentionListSkeleton } from "../../_components/chaser-skeletons";
import { OptionSelect } from "../../_components/option-select";
import { AttentionCard } from "./attention-card";

export function AttentionList() {
  const state = useAttention();

  if (state.isLoading) return <AttentionListSkeleton />;
  if (state.isError) return <p className="text-[14px] text-zinc-500">The attention queue could not be loaded.</p>;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="text-[16px] font-semibold">Needs attention</h2>
          <p className="text-[13px] text-zinc-500">
            Problems Chaser can&apos;t fix on its own, most urgent first. Set a follow-up date to come back to one, or snooze it for a few days.
          </p>
        </div>
        {state.projects.length > 1 && (
          <OptionSelect
            value={state.projectId}
            onChange={state.setProjectId}
            options={[{ value: "", label: "All projects" }, ...state.projects.map((project) => ({ value: String(project.id), label: project.title }))]}
            className="h-9 w-48 text-[13px]"
            aria-label="Project"
          />
        )}
      </div>

      {state.items.length === 0 ? (
        <div className="flex flex-col items-center gap-2 rounded-xl bg-zinc-50 px-6 py-14 text-center dark:bg-zinc-900">
          <CircleCheck className="size-6 text-brand-600" />
          <p className="text-[15px] font-medium">All clear</p>
          <p className="max-w-sm text-[13px] text-zinc-500">Nothing needs you right now. Blocked tasks, missed dates and sheet problems show up here.</p>
        </div>
      ) : (
        <ul className="space-y-2">
          {state.items.map((item) => (
            <AttentionCard
              key={item.key}
              item={item}
              isBusy={state.busyKey === item.key}
              onAct={(action, date) => state.act(item, action, date)}
              onSnooze={(days) => state.snooze(item, days)}
            />
          ))}
        </ul>
      )}
    </div>
  );
}
