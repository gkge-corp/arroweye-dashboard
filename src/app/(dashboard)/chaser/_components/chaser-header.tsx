"use client";

import { mdiAccountGroupOutline, mdiAlertCircleOutline, mdiBellRingOutline, mdiEmailOutline, mdiGoogleSpreadsheet, mdiSitemapOutline } from "@mdi/js";
import { usePathname } from "next/navigation";
import { SectionDock } from "@/components/section-dock";
import { useAttentionQuery } from "@/hooks/chaser/use-attention";
import { useSheetsQuery } from "@/hooks/chaser/use-sheets";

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
  const sections = SECTIONS.map(({ matches, ...section }) => ({ ...section, isActive: matches(pathname), count: badges[section.href] ?? 0 }));

  return (
    <div className="flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="text-[25px] font-semibold leading-tight tracking-[-0.025em]">Chaser</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Turn meetings into tracked tasks, then let Chaser follow up. Nothing is written or sent until you approve it.
        </p>
      </div>
      <SectionDock label="Chaser sections" sections={sections} />
    </div>
  );
}
