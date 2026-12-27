import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

const Bone = ({ className }: { className?: string }) => <Skeleton className={cn("bg-zinc-100 dark:bg-zinc-800", className)} />;

function Loading({ label, className, children }: { label: string; className?: string; children: React.ReactNode }) {
  return (
    <div role="status" aria-busy="true" className={className}>
      <span className="sr-only">{label}</span>
      {children}
    </div>
  );
}

export function CanopySkeleton() {
  return (
    <Loading label="Loading Canopy" className="space-y-6">
      <div className="space-y-2">
        <Bone className="h-7 w-32" />
        <Bone className="h-4 w-44" />
      </div>
      <Bone className="h-36 w-full rounded-xl" />
    </Loading>
  );
}

export function RegisterSkeleton() {
  return (
    <Loading label="Loading the register" className="space-y-4">
      <div className="space-y-2">
        <Bone className="h-5 w-36" />
        <Bone className="h-4 w-96 max-w-full" />
      </div>
      <Bone className="h-32 w-full rounded-2xl" />
    </Loading>
  );
}

export function TenanciesSkeleton() {
  return (
    <Loading label="Loading tenancies" className="space-y-4">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        <Bone className="h-20 rounded-xl" />
        <Bone className="h-20 rounded-xl" />
        <Bone className="col-span-2 h-20 rounded-xl sm:col-span-1" />
      </div>
      <div className="space-y-2">
        <Bone className="h-5 w-28" />
        <Bone className="h-4 w-80 max-w-full" />
      </div>
      <Bone className="h-8 w-full max-w-md rounded-lg" />
      <Bone className="h-80 w-full rounded-lg" />
    </Loading>
  );
}

export function MembersSkeleton() {
  return (
    <Loading label="Loading members" className="space-y-1">
      {[0, 1, 2].map((index) => (
        <div key={index} className="flex items-center gap-3 py-3">
          <Bone className="size-8 shrink-0 rounded-full" />
          <div className="flex-1 space-y-2">
            <Bone className="h-4 w-40" />
            <Bone className="h-3 w-56 max-w-full" />
          </div>
          <Bone className="hidden h-9 w-44 rounded-lg sm:block" />
        </div>
      ))}
    </Loading>
  );
}
