"use client";

import { mdiAccountGroupOutline, mdiGoogleSpreadsheet, mdiHomeCityOutline, mdiKeyOutline } from "@mdi/js";
import { usePathname } from "next/navigation";
import { SectionDock } from "@/components/section-dock";
import { useCanopyAccess } from "@/hooks/canopy/use-canopy-access";
import { useCanopyRegisterQuery } from "@/hooks/canopy/use-canopy-register";
import { CANOPY_ROLE_LABELS, type CanopyPermission } from "@/types/canopy";

interface Section {
  href: string;
  label: string;
  icon: string;
  permission?: CanopyPermission;
}

const SECTIONS: Section[] = [
  { href: "/canopy", label: "Portfolio", icon: mdiHomeCityOutline },
  { href: "/canopy/tenancies", label: "Tenancies", icon: mdiKeyOutline, permission: "tenancies.view" },
  { href: "/canopy/register", label: "Register", icon: mdiGoogleSpreadsheet, permission: "register.manage" },
  { href: "/canopy/members", label: "Members", icon: mdiAccountGroupOutline, permission: "members.manage" },
];

export function CanopyHeader() {
  const pathname = usePathname() ?? "";
  const { access, can } = useCanopyAccess();
  const register = useCanopyRegisterQuery();
  if (!access) return null;

  const sections = SECTIONS.filter(({ permission }) => !permission || can(permission)).map(({ href, label, icon }) => ({
    href,
    label,
    icon,
    isActive: href === "/canopy" ? pathname === href || pathname.startsWith("/canopy/properties") : pathname.startsWith(href),
    count: href === "/canopy/register" ? register.data?.issues.length : undefined,
  }));

  return (
    <div>
      <h1 className="text-[25px] font-semibold leading-tight tracking-[-0.025em]">Canopy</h1>
      <p className="mt-1 text-sm text-muted-foreground">
        {access.organization_name} · {CANOPY_ROLE_LABELS[access.role]}
      </p>
      {sections.length > 1 && <SectionDock label="Canopy sections" sections={sections} />}
    </div>
  );
}
