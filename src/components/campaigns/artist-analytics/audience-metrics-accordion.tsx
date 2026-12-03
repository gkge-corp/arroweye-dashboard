"use client";

import { useState, type ReactNode } from "react";
import { ChevronDown } from "lucide-react";

const CONTENT_ID = "audience-metrics";

/** Collapsed by default, like the security section on the marketplace page. */
export function AudienceMetricsAccordion({ children }: { children: ReactNode }) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div>
      {!isOpen && (
        <button
          type="button"
          onClick={() => setIsOpen(true)}
          aria-controls={CONTENT_ID}
          aria-expanded="false"
          className="mx-auto flex flex-col items-center gap-1 rounded-md px-4 py-2 font-SansFlex text-[12px] font-semibold uppercase tracking-[0.12em] text-muted-foreground outline-none transition-colors hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
        >
          Audience metrics
          <ChevronDown className="size-5" aria-hidden="true" />
        </button>
      )}

      <div
        id={CONTENT_ID}
        aria-hidden={!isOpen}
        inert={!isOpen}
        className={`grid transition-[grid-template-rows,opacity] duration-500 ease-in-out ${
          isOpen
            ? "grid-rows-[1fr] opacity-100"
            : "pointer-events-none grid-rows-[0fr] opacity-0"
        }`}
      >
        <div className="overflow-hidden">
          <div className="space-y-[20px]">
            {children}
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              aria-controls={CONTENT_ID}
              aria-expanded="true"
              className="mx-auto flex flex-col items-center gap-1 rounded-md px-4 py-2 font-SansFlex text-[12px] font-semibold uppercase tracking-[0.12em] text-muted-foreground outline-none transition-colors hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
            >
              <ChevronDown className="size-5 rotate-180" aria-hidden="true" />
              Hide audience metrics
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
