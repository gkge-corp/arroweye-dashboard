"use client";

import MdiIcon from "@mdi/react";
import Link from "next/link";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";

export interface DockSection {
  href: string;
  label: string;
  /** An @mdi/js path. */
  icon: string;
  isActive: boolean;
  /** Things waiting there; above zero the icon gets a dot. */
  count?: number;
}

/** The floating dock that moves between the sections of a sub-app such as Chaser or Canopy. */
export function SectionDock({ label, sections }: { label: string; sections: DockSection[] }) {
  return (
    // The strip spans the page width to centre the dock; only the dock itself takes clicks.
    <nav aria-label={label} className="pointer-events-none fixed inset-x-0 bottom-4 z-30 flex justify-center lg:left-32">
      <div className="pointer-events-auto flex h-[50px] items-center gap-4 rounded-sm border border-zinc-200/90 bg-white/95 px-3 shadow-sm backdrop-blur-md dark:border-zinc-800 dark:bg-zinc-950/95">
        {sections.map(({ href, label: name, icon, isActive, count = 0 }) => (
          <Tooltip key={href}>
            <TooltipTrigger asChild>
              <Link
                href={href}
                aria-label={count > 0 ? `${name} (${count})` : name}
                aria-current={isActive ? "page" : undefined}
                className={cn(
                  "relative flex size-8 shrink-0 items-center justify-center rounded-md outline-none transition-[color,transform,background-color] duration-150 active:scale-[0.96] focus-visible:bg-zinc-100 focus-visible:ring-2 focus-visible:ring-zinc-400/35 dark:focus-visible:bg-zinc-900",
                  isActive
                    ? "bg-zinc-100 text-zinc-950 dark:bg-zinc-800 dark:text-zinc-50"
                    : "text-zinc-800 hover:text-zinc-900 dark:text-zinc-300 dark:hover:text-zinc-500",
                )}
              >
                <span className="flex size-6 items-center justify-center">
                  <MdiIcon className="size-full" path={icon} />
                </span>
                {count > 0 && (
                  <span aria-hidden="true" className="absolute top-0 right-0 size-2 rounded-full bg-red-500 ring-2 ring-white dark:ring-zinc-950" />
                )}
              </Link>
            </TooltipTrigger>
            <TooltipContent side="top" sideOffset={10}>
              {count > 0 ? `${name} · ${count}` : name}
            </TooltipContent>
          </Tooltip>
        ))}
      </div>
    </nav>
  );
}
