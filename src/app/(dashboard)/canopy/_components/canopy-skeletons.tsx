import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

const Bone = ({ className }: { className?: string }) => <Skeleton className={cn("bg-zinc-200/70 dark:bg-zinc-700/60", className)} />;

function Loading({ label, className, children }: { label: string; className?: string; children: React.ReactNode }) {
  return (
    <div role="status" aria-busy="true" className={className}>
      <span className="sr-only">{label}</span>
      {children}
    </div>
  );
}

/** Stands in for one line of text, inside a heading or paragraph. */
export const TextSkeleton = ({ className }: { className?: string }) => <Bone className={cn("h-4", className)} />;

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

export function ReportSkeleton() {
  return (
    <Loading label="Loading the report" className="space-y-8">
      <Bone className="h-8 w-full max-w-2xl rounded-lg" />
      {[0, 1, 2].map((section) => (
        <div key={section} className="space-y-3">
          <Bone className="h-5 w-44" />
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            {[0, 1, 2, 3].map((tile) => (
              <Bone key={tile} className="h-24 rounded-xl" />
            ))}
          </div>
        </div>
      ))}
    </Loading>
  );
}

const LINE_WIDTHS = ["w-3/5", "w-2/5", "w-1/2", "w-2/3"];

/** A list of rows, each a title and detail with an amount and a tag beside them. */
export function RowsSkeleton({ rows = 9 }: { rows?: number }) {
  return (
    <Loading label="Loading the rows" className="divide-y divide-zinc-100 dark:divide-zinc-800">
      {Array.from({ length: rows }, (_, row) => (
        <div key={row} className="flex items-start justify-between gap-4 py-3">
          <div className="flex-1 space-y-2">
            <Bone className={cn("h-4", LINE_WIDTHS[row % LINE_WIDTHS.length])} />
            <Bone className="h-3 w-4/5" />
            <Bone className="h-3 w-1/2" />
          </div>
          <div className="flex flex-col items-end gap-2">
            <Bone className="h-4 w-20" />
            <Bone className="h-5 w-14" />
          </div>
        </div>
      ))}
    </Loading>
  );
}

function DetailBones({ count }: { count: number }) {
  return (
    <div className="grid grid-cols-2 gap-x-4 gap-y-4">
      {Array.from({ length: count }, (_, index) => (
        <div key={index} className="space-y-1.5">
          <Bone className="h-3 w-20" />
          <Bone className={cn("h-4", LINE_WIDTHS[index % LINE_WIDTHS.length])} />
        </div>
      ))}
    </div>
  );
}

export function TenantSkeleton() {
  return (
    <Loading label="Loading the tenant's details" className="space-y-5">
      <div className="flex gap-1.5">
        <Bone className="h-5 w-16" />
        <Bone className="h-5 w-12" />
      </div>
      <DetailBones count={5} />
      {[6, 2, 2, 2].map((count, section) => (
        <div key={section} className="space-y-3.5 border-t border-zinc-100 pt-5 dark:border-zinc-800">
          <Bone className="h-4 w-28" />
          <DetailBones count={count} />
        </div>
      ))}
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
