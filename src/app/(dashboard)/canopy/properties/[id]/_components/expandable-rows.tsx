"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";

const SHOWN = 8;

interface ExpandableRowsProps<T> {
  rows: T[];
  empty: string;
  children: (rows: T[]) => React.ReactNode;
}

/** A list that starts short, so one long section doesn't bury the next. */
export function ExpandableRows<T>({ rows, empty, children }: ExpandableRowsProps<T>) {
  const [isExpanded, setExpanded] = useState(false);
  if (!rows.length) return <p className="rounded-xl bg-zinc-50 p-4 text-[13px] text-zinc-500 dark:bg-zinc-900">{empty}</p>;
  return (
    <div className="rounded-xl border border-zinc-200 px-4 py-1 dark:border-zinc-800">
      {children(isExpanded ? rows : rows.slice(0, SHOWN))}
      {rows.length > SHOWN && (
        <Button variant="ghost" size="lg" className="mb-2 w-full" onClick={() => setExpanded(!isExpanded)}>
          {isExpanded ? "Show fewer" : `Show all ${rows.length}`}
        </Button>
      )}
    </div>
  );
}
