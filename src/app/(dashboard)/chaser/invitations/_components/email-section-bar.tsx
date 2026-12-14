"use client";

import { RotateCcw } from "lucide-react";
import { cn } from "@/lib/utils";

export type EmailSection = "copy" | "design";

const SECTIONS: EmailSection[] = ["copy", "design"];

/** The Copy / Design switch above each email's editor, with that section's reset on the right. */
export function EmailSectionBar({
  section,
  onSectionChange,
  resetLabel,
  resetDisabled,
  onReset,
}: {
  section: EmailSection;
  onSectionChange: (section: EmailSection) => void;
  resetLabel?: string;
  resetDisabled?: boolean;
  onReset?: () => void;
}) {
  return (
    <div className="sticky top-0 z-10 flex items-center justify-between gap-2 border-b border-border bg-background px-4 py-2 text-[12px]">
      <div className="flex items-center gap-1">
        {SECTIONS.map((id) => (
          <button
            key={id}
            type="button"
            aria-pressed={section === id}
            onClick={() => onSectionChange(id)}
            className={cn(
              "rounded-md px-2.5 py-1 text-[12px] font-medium capitalize transition-colors",
              section === id
                ? "bg-zinc-100 text-zinc-950 dark:bg-zinc-800 dark:text-zinc-50"
                : "text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100",
            )}
          >
            {id}
          </button>
        ))}
      </div>
      {onReset && resetLabel && (
        <button
          type="button"
          disabled={resetDisabled}
          onClick={onReset}
          className="inline-flex items-center gap-1 font-medium text-primary hover:underline disabled:opacity-40"
        >
          <RotateCcw className="size-3.5" />
          {resetLabel}
        </button>
      )}
    </div>
  );
}
