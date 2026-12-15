import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import { panelCardClassName, panelClassName } from "./field-classes";

const tone = "bg-zinc-100 dark:bg-zinc-800";

function Bone({ className }: { className?: string }) {
  return <Skeleton className={cn(tone, className)} />;
}

function Loading({ label, className, children }: { label: string; className?: string; children: React.ReactNode }) {
  return (
    <div role="status" aria-busy="true" className={className}>
      <span className="sr-only">{label}</span>
      {children}
    </div>
  );
}

const repeat = (count: number) => Array.from({ length: count }, (_, index) => index);

function PanelCardBones() {
  return (
    <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
      {repeat(3).map((index) => (
        <li key={index} className={cn(panelCardClassName, "border-zinc-200 dark:border-zinc-700")}>
          <div className={panelClassName}>
            <div className="flex items-center gap-3">
              <Bone className="size-10 shrink-0 rounded-xl" />
              <div className="flex-1 space-y-2">
                <Bone className="h-4 w-32" />
                <Bone className="h-3 w-20" />
              </div>
            </div>
            <Bone className="h-4 w-40" />
          </div>
          <div className="flex h-12 items-center px-4">
            <Bone className="h-3 w-28 bg-zinc-200 dark:bg-zinc-700" />
          </div>
        </li>
      ))}
    </ul>
  );
}

export function MeetingsListSkeleton() {
  return (
    <Loading label="Loading meetings" className="space-y-4">
      <div className="flex flex-wrap items-center gap-3">
        <Bone className="h-10 min-w-56 flex-1 rounded-lg sm:max-w-xs" />
        <div className="flex gap-1">
          {repeat(4).map((index) => (
            <Bone key={index} className="h-8 w-24 rounded-full" />
          ))}
        </div>
        <Bone className="ml-auto h-10 w-36 rounded-lg" />
      </div>
      <ul className="-mx-3 space-y-0.5">
        {repeat(5).map((index) => (
          <li key={index} className="flex items-center gap-4 px-3 py-3">
            <Bone className="h-12 w-12 shrink-0 rounded-lg" />
            <div className="min-w-0 flex-1 space-y-2">
              <Bone className="h-4 w-1/3" />
              <Bone className="h-3 w-1/2" />
            </div>
            <Bone className="hidden h-6 w-20 rounded-full sm:block" />
          </li>
        ))}
      </ul>
    </Loading>
  );
}

export function MeetingReviewSkeleton() {
  return (
    <Loading label="Loading meeting" className="space-y-4">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div className="space-y-2">
          <Bone className="h-4 w-20" />
          <Bone className="h-3 w-40" />
          <Bone className="h-7 w-48" />
          <Bone className="h-4 w-32" />
        </div>
        <div className="flex gap-2">
          <Bone className="h-10 w-36 rounded-lg" />
          <Bone className="h-10 w-28 rounded-lg" />
        </div>
      </header>
      <div className="flex items-center justify-between gap-2">
        <Bone className="h-5 w-32" />
        <Bone className="h-10 w-48 rounded-lg" />
      </div>
      <div className="space-y-3">
        {repeat(4).map((index) => (
          <div key={index} className="flex gap-4">
            <Bone className="mt-3.5 size-7 shrink-0 rounded-full" />
            <div className="flex-1 space-y-2 rounded-xl bg-zinc-900/5 px-4 py-3 dark:bg-white/5">
              <Bone className="h-3 w-40" />
              <Bone className="h-4 w-2/3" />
            </div>
          </div>
        ))}
      </div>
      <Bone className="h-40 w-full rounded-xl" />
    </Loading>
  );
}

export function TemplateGridSkeleton() {
  return (
    <Loading label="Loading templates" className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
      {repeat(6).map((index) => (
        <div key={index} className={cn(panelCardClassName, "border-zinc-200 dark:border-zinc-700")}>
          <div className={panelClassName}>
            <div className="flex items-center gap-3">
              <Bone className="size-10 shrink-0 rounded-xl" />
              <Bone className="h-4 w-32" />
            </div>
            <div className="space-y-1.5 py-0.5">
              <Bone className="h-3.5 w-full" />
              <Bone className="h-3.5 w-2/3" />
            </div>
          </div>
          <div className="flex h-11 items-center justify-between px-4">
            <Bone className="h-6 w-28 rounded-md bg-zinc-200 dark:bg-zinc-700" />
            <Bone className="h-3 w-12 bg-zinc-200 dark:bg-zinc-700" />
          </div>
        </div>
      ))}
    </Loading>
  );
}

export function AutomationsListSkeleton() {
  return (
    <Loading label="Loading automations" className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="space-y-2">
          <Bone className="h-5 w-32" />
          <Bone className="h-4 w-80 max-w-full" />
        </div>
        <Bone className="h-10 w-40 rounded-lg" />
      </div>
      <PanelCardBones />
    </Loading>
  );
}

export function FlowEditorSkeleton() {
  return (
    <Loading
      label="Loading automation"
      className="flex h-[calc(100dvh-7rem)] min-h-[520px] flex-col overflow-hidden rounded-xl bg-white dark:bg-zinc-950"
    >
      <div className="flex items-center gap-3 px-3 py-2">
        <Bone className="size-9 rounded-lg" />
        <Bone className="h-5 w-40" />
        <Bone className="h-5 w-12" />
        <Bone className="h-8 w-40 rounded-lg" />
        <Bone className="mx-auto h-9 w-40 rounded-lg" />
        <Bone className="h-10 w-28 rounded-lg" />
      </div>
      <div className="flex min-h-0 flex-1">
        <div className="w-60 shrink-0 space-y-2 p-3">
          {repeat(6).map((index) => (
            <Bone key={index} className="h-10 w-full rounded-lg" />
          ))}
        </div>
        <div className="flex min-w-0 flex-1 flex-col items-center gap-10 rounded-xl bg-zinc-50 pt-16 dark:bg-zinc-900/40">
          {repeat(3).map((index) => (
            <Bone key={index} className="h-16 w-64 rounded-xl bg-white dark:bg-zinc-800" />
          ))}
        </div>
      </div>
    </Loading>
  );
}

export function SheetsListSkeleton() {
  return (
    <Loading label="Loading project sheets" className="space-y-4">
      <div className="space-y-2">
        <Bone className="h-5 w-36" />
        <Bone className="h-4 w-96 max-w-full" />
      </div>
      <PanelCardBones />
    </Loading>
  );
}

export function FollowUpsListSkeleton() {
  return (
    <Loading label="Loading follow-ups" className="space-y-4">
      <div className="space-y-2">
        <Bone className="h-5 w-28" />
        <Bone className="h-4 w-96 max-w-full" />
      </div>
      <ul className="space-y-3">
        {repeat(3).map((index) => (
          <li key={index} className="space-y-3 rounded-xl bg-zinc-50 p-4 dark:bg-zinc-900">
            <div className="flex items-center justify-between gap-3">
              <Bone className="h-4 w-64 max-w-full bg-white dark:bg-zinc-800" />
              <Bone className="h-5 w-16 rounded-full bg-white dark:bg-zinc-800" />
            </div>
            <Bone className="h-3 w-48 bg-white dark:bg-zinc-800" />
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {repeat(4).map((cell) => (
                <Bone key={cell} className="h-8 bg-white dark:bg-zinc-800" />
              ))}
            </div>
            <Bone className="h-8 w-72 max-w-full rounded-lg bg-white dark:bg-zinc-800" />
          </li>
        ))}
      </ul>
    </Loading>
  );
}

export function AttentionListSkeleton() {
  return (
    <Loading label="Loading the attention queue" className="space-y-4">
      <div className="space-y-2">
        <Bone className="h-5 w-36" />
        <Bone className="h-4 w-96 max-w-full" />
      </div>
      <ul className="space-y-2">
        {repeat(4).map((index) => (
          <li key={index} className="flex items-start gap-3 rounded-xl bg-zinc-50 p-4 dark:bg-zinc-900">
            <Bone className="size-9 shrink-0 rounded-lg bg-white dark:bg-zinc-800" />
            <div className="flex-1 space-y-2">
              <Bone className="h-3 w-20 bg-white dark:bg-zinc-800" />
              <Bone className="h-4 w-80 max-w-full bg-white dark:bg-zinc-800" />
              <Bone className="h-3 w-52 max-w-full bg-white dark:bg-zinc-800" />
              <Bone className="h-3 w-64 max-w-full bg-white dark:bg-zinc-800" />
            </div>
            <Bone className="h-8 w-24 rounded-lg bg-white dark:bg-zinc-800" />
          </li>
        ))}
      </ul>
    </Loading>
  );
}
