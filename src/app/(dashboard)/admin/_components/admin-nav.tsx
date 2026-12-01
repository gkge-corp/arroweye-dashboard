"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  mdiAccountMultipleOutline,
  mdiBullhornOutline,
  mdiDomain,
  mdiHistory,
  mdiMicrophoneVariant,
} from "@mdi/js";
import MdiIcon from "@mdi/react";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";

const ADMIN_SECTIONS = [
  { href: "/admin/users", label: "Users", icon: mdiAccountMultipleOutline },
  { href: "/admin/organizations", label: "Organizations", icon: mdiDomain },
  { href: "/admin/campaigns", label: "Campaigns", icon: mdiBullhornOutline },
  { href: "/admin/artists", label: "Artists", icon: mdiMicrophoneVariant },
  { href: "/admin/audit-log", label: "Audit log", icon: mdiHistory },
];

export function AdminNav() {
  const pathname = usePathname();

  return (
    <div className="fixed inset-x-0 bottom-4 z-30 flex justify-center lg:left-32">
      <nav
        aria-label="Admin sections"
        className="flex h-[50px] w-[calc(100vw-2rem)] max-w-[310px] items-center justify-between rounded-sm border border-zinc-200/90 bg-white/95 px-3 shadow-sm backdrop-blur-md dark:border-zinc-800 dark:bg-zinc-950/95"
      >
        {ADMIN_SECTIONS.map((section) => {
          const active =
            pathname === section.href ||
            pathname?.startsWith(`${section.href}/`);

          return (
            <Tooltip key={section.href}>
              <TooltipTrigger asChild>
                <Link
                  href={section.href}
                  aria-label={section.label}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "relative flex size-8 shrink-0 items-center justify-center rounded-md outline-none transition-[color,transform,background-color] duration-150 active:scale-[0.96] focus-visible:bg-zinc-100 focus-visible:ring-2 focus-visible:ring-zinc-400/35 dark:focus-visible:bg-zinc-900",
                    active
                      ? "bg-zinc-100 text-zinc-950 dark:bg-zinc-900 dark:text-zinc-50"
                      : "text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100",
                  )}
                >
                  <MdiIcon className="size-6" path={section.icon} />
                </Link>
              </TooltipTrigger>
              <TooltipContent side="top" sideOffset={10}>
                {section.label}
              </TooltipContent>
            </Tooltip>
          );
        })}
      </nav>
    </div>
  );
}
