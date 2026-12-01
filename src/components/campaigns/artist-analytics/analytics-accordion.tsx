"use client";

import { useId, useState, type ReactNode } from "react";
import { ChevronDown } from "lucide-react";

import { cn } from "@/lib/utils";

const toggleClassName =
  "grid size-8 place-items-center rounded-md text-[#2f80ed] outline-none transition-colors hover:text-[#1769d2] focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2";

/** Collapsed section opened from a centred label, like the setup page's security section. */
export function AnalyticsAccordion({
  label,
  children,
}: {
  label: string;
  children: ReactNode;
}) {
  const [isExpanded, setIsExpanded] = useState(false);
  const contentId = useId();

  return (
    <section>
      {!isExpanded && (
        <div className="flex flex-col items-center gap-1 py-2 font-SansFlex text-[12px] font-semibold uppercase tracking-[0.12em] text-[#2f80ed]">
          <span>{label}</span>
          <button
            type="button"
            onClick={() => setIsExpanded(true)}
            aria-label={`Show ${label}`}
            aria-controls={contentId}
            aria-expanded="false"
            className={toggleClassName}
          >
            <ChevronDown className="size-5" aria-hidden="true" />
          </button>
        </div>
      )}

      <div
        id={contentId}
        aria-hidden={!isExpanded}
        inert={!isExpanded}
        className={cn(
          "grid transition-[grid-template-rows,opacity] duration-500 ease-in-out",
          isExpanded
            ? "grid-rows-[1fr] opacity-100"
            : "pointer-events-none grid-rows-[0fr] opacity-0",
        )}
      >
        <div className="overflow-hidden">
          <div className="space-y-[20px]">
            {children}
            <button
              type="button"
              onClick={() => setIsExpanded(false)}
              aria-label={`Hide ${label}`}
              aria-controls={contentId}
              aria-expanded="true"
              className={cn(toggleClassName, "mx-auto size-10")}
            >
              <ChevronDown className="size-5 rotate-180" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
