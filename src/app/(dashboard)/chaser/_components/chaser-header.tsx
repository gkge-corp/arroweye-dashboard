"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAttentionQuery } from "@/hooks/chaser/use-attention";
import { useSheetsQuery } from "@/hooks/chaser/use-sheets";
import { cn } from "@/lib/utils";

const SECTIONS = [
  { href: "/chaser", label: "Meetings", matches: (path: string) => path === "/chaser" || path.startsWith("/chaser/meetings") },
  { href: "/chaser/attention", label: "Attention", matches: (path: string) => path.startsWith("/chaser/attention") },
  { href: "/chaser/follow-ups", label: "Follow-ups", matches: (path: string) => path.startsWith("/chaser/follow-ups") },
  { href: "/chaser/automations", label: "Automations", matches: (path: string) => path.startsWith("/chaser/automations") },
  { href: "/chaser/invitations", label: "Invitations", matches: (path: string) => path.startsWith("/chaser/invitations") },
  { href: "/chaser/sheets", label: "Sheets", matches: (path: string) => path.startsWith("/chaser/sheets") },
];

export function ChaserHeader() {
  const pathname = usePathname() ?? "";
  const sheets = useSheetsQuery();
  const openIssues = (sheets.data ?? []).reduce((total, project) => total + project.issues.length, 0);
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
      <nav aria-label="Chaser sections" className="flex rounded-lg bg-zinc-100 p-1 dark:bg-zinc-900">
        {SECTIONS.map((section) => {
          const active = section.matches(pathname);
          return (
            <Link
              key={section.href}
              href={section.href}
              aria-current={active ? "page" : undefined}
              className={cn(
                "rounded-md px-3 py-1.5 text-[13px] font-medium transition-colors",
                active
                  ? "bg-white text-zinc-950 shadow-sm dark:bg-zinc-800 dark:text-zinc-50"
                  : "text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100",
              )}
            >
              {section.label}
              {(badges[section.href] ?? 0) > 0 && (
                <span className="ml-1.5 rounded-full bg-amber-500 px-1.5 text-[11px] font-semibold tabular-nums text-white">{badges[section.href]}</span>
              )}
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
