"use client";

import Link from "next/link";
import { Skeleton } from "@/components/ui/skeleton";
import { useAdminAuditLog } from "@/hooks/admin/use-admin-audit-log";
import type { AdminAuditEntry } from "@/types/admin";
import { formatAdminDateTime, formatAuditValue, humanizeKey } from "./admin-format";
import { AdminPagination } from "./admin-pagination";

const ENTITY_PATHS: Record<string, string> = {
  user: "/admin/users",
  organization: "/admin/organizations",
  campaign: "/admin/campaigns",
  artist: "/admin/artists",
};

function AuditChanges({ entry }: { entry: AdminAuditEntry }) {
  const keys = [...new Set([...Object.keys(entry.before ?? {}), ...Object.keys(entry.after ?? {})])];
  if (keys.length === 0) return null;

  return (
    <ul className="mt-2 space-y-1 rounded-lg bg-muted/50 px-3 py-2 text-xs">
      {keys.map((key) => (
        <li key={key} className="flex flex-wrap gap-x-1.5">
          <span className="text-muted-foreground">{humanizeKey(key)}:</span>
          {entry.before && key in entry.before && (
            <span className="line-clamp-3 text-muted-foreground line-through">{formatAuditValue(entry.before[key])}</span>
          )}
          {entry.after && key in entry.after && <span className="line-clamp-3">{formatAuditValue(entry.after[key])}</span>}
        </li>
      ))}
    </ul>
  );
}

function EntityLink({ entry }: { entry: AdminAuditEntry }) {
  const label = `${humanizeKey(entry.entity)} #${entry.entity_id}`;
  const base = ENTITY_PATHS[entry.entity];
  if (!base) return <span>{label}</span>;
  return (
    <Link href={`${base}/${entry.entity_id}`} className="font-medium hover:underline">
      {label}
    </Link>
  );
}

/** Change history for one record, or for every record when `entity` is left out. */
export function AdminAuditLog({ entity, entityId }: { entity?: string; entityId?: string | number }) {
  const { data, isLoading, setPage } = useAdminAuditLog(entity, entityId);
  const showEntity = entity === undefined;

  if (isLoading) return <Skeleton className="h-24 w-full rounded-[12px]" />;
  if (!data || data.count === 0) return <p className="text-sm text-muted-foreground">No changes recorded yet.</p>;

  return (
    <div>
      <ol className="divide-y divide-border">
        {data.results.map((entry) => (
          <li key={entry.id} className="py-3 text-sm first:pt-0 last:pb-0">
            <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
              {showEntity && <EntityLink entry={entry} />}
              <span className="font-medium">{humanizeKey(entry.action)}</span>
              <time className="ml-auto text-xs text-muted-foreground" dateTime={entry.created_at}>
                {formatAdminDateTime(entry.created_at)}
              </time>
            </div>
            <p className="mt-0.5 truncate text-xs text-muted-foreground">by {entry.actor.email}</p>
            <AuditChanges entry={entry} />
          </li>
        ))}
      </ol>
      {data.pages > 1 && (
        <AdminPagination page={data.page} pages={data.pages} count={data.count} onPageChange={setPage} />
      )}
    </div>
  );
}
