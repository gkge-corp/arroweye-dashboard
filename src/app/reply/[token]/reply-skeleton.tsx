import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

function Bone({ className }: { className: string }) {
  return <Skeleton className={cn("bg-zinc-100 dark:bg-zinc-800", className)} />;
}

/** The reply form's shape while the task loads. */
export function ReplySkeleton() {
  return (
    <div role="status" aria-busy="true" className="space-y-6">
      <span className="sr-only">Loading task</span>
      <div className="space-y-3">
        <Bone className="h-3.5 w-20" />
        <div className="space-y-3">
          <Bone className="h-5 w-full" />
          <Bone className="h-5 w-2/3" />
        </div>
        <Bone className="h-3.5 w-44" />
      </div>
      <div className="space-y-2">
        {["w-20", "w-24", "w-28"].map((width) => (
          <div key={width} className="flex items-center gap-3 rounded-xl border border-zinc-200 p-3 dark:border-zinc-700">
            <Bone className="size-10 shrink-0 rounded-lg" />
            <div className="flex-1 space-y-2">
              <Bone className={cn("h-3.5", width)} />
              <Bone className="h-3 w-4/5" />
            </div>
          </div>
        ))}
        <div className="flex h-[50px] items-center rounded-xl border border-zinc-200 px-4 dark:border-zinc-700">
          <Bone className="h-3.5 w-28" />
        </div>
        <Bone className="mt-5 h-11 rounded-lg" />
      </div>
    </div>
  );
}
