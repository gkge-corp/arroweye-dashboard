"use client";

import { mdiAccountGroupOutline, mdiAlertCircleOutline, mdiBellRingOutline, mdiEmailOutline, mdiGoogleSpreadsheet, mdiSitemapOutline } from "@mdi/js";
import MdiIcon from "@mdi/react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { useAttentionQuery } from "@/hooks/chaser/use-attention";
import { useSheetsQuery } from "@/hooks/chaser/use-sheets";
import { cn } from "@/lib/utils";

const SECTIONS = [
  { href: "/chaser", label: "Meetings", icon: mdiAccountGroupOutline, matches: (path: string) => path === "/chaser" || path.startsWith("/chaser/meetings") },
  { href: "/chaser/attention", label: "Attention", icon: mdiAlertCircleOutline, matches: (path: string) => path.startsWith("/chaser/attention") },
  { href: "/chaser/follow-ups", label: "Follow-ups", icon: mdiBellRingOutline, matches: (path: string) => path.startsWith("/chaser/follow-ups") },
  { href: "/chaser/automations", label: "Automations", icon: mdiSitemapOutline, matches: (path: string) => path.startsWith("/chaser/automations") },
  { href: "/chaser/invitations", label: "Invitations", icon: mdiEmailOutline, matches: (path: string) => path.startsWith("/chaser/invitations") },
  { href: "/chaser/sheets", label: "Sheets", icon: mdiGoogleSpreadsheet, matches: (path: string) => path.startsWith("/chaser/sheets") },
];

export function ChaserHeader() {
  const pathname = usePathname() ?? "";
  const sheets = useSheetsQuery();
  const openIssues = (sheets.data ?? []).reduce((total, project) => total + project.issues.length + (project.sync_error ? 1 : 0), 0);
  const attention = useAttentionQuery();
  const badges: Record<string, number> = {
    "/chaser/attention": attention.data?.items.length ?? 0,
    "/chaser/sheets": openIssues,
  };

  return (
    <div className="flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="text-[25px] font-semibold leading-tight tracking-[-0.025em]">Chaser</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Turn meetings into tracked tasks, then let Chaser follow up. Nothing is written or sent until you approve it.
        </p>
      </div>
      {/* The strip spans the page width to centre the dock; only the dock itself takes clicks. */}
      <nav aria-label="Chaser sections" className="pointer-events-none fixed inset-x-0 bottom-4 z-30 flex justify-center lg:left-32">
        <div className="pointer-events-auto flex h-[50px] items-center gap-4 rounded-sm border border-zinc-200/90 bg-white/95 px-3 shadow-sm backdrop-blur-md dark:border-zinc-800 dark:bg-zinc-950/95">
          {SECTIONS.map((section) => {
            const active = section.matches(pathname);
            const count = badges[section.href] ?? 0;
            return (
              <Tooltip key={section.href}>
                <TooltipTrigger asChild>
                  <Link
                    href={section.href}
                    aria-label={count > 0 ? `${section.label} (${count})` : section.label}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "relative flex size-8 shrink-0 items-center justify-center rounded-md outline-none transition-[color,transform,background-color] duration-150 active:scale-[0.96] focus-visible:bg-zinc-100 focus-visible:ring-2 focus-visible:ring-zinc-400/35 dark:focus-visible:bg-zinc-900",
                      active
                        ? "bg-zinc-100 text-zinc-950 dark:bg-zinc-800 dark:text-zinc-50"
                        : "text-zinc-800 hover:text-zinc-900 dark:text-zinc-300 dark:hover:text-zinc-500",
                    )}
                  >
                    <span className="flex size-6 items-center justify-center">
                      <MdiIcon className="size-full" path={section.icon} />
                    </span>
                    {count > 0 && (
                      <span
                        aria-hidden="true"
                        className="absolute top-0 right-0 size-2 rounded-full bg-red-500 ring-2 ring-white dark:ring-zinc-950"
                      />
                    )}
                  </Link>
                </TooltipTrigger>
                <TooltipContent side="top" sideOffset={10}>
                  {count > 0 ? `${section.label} · ${count}` : section.label}
                </TooltipContent>
              </Tooltip>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
