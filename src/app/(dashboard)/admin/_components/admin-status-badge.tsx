import type { ReactNode } from "react";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

export function AdminStatusBadge({ active, activeLabel = "Active", inactiveLabel = "Inactive" }: {
  active: boolean;
  activeLabel?: string;
  inactiveLabel?: string;
}) {
  return (
    <Badge
      variant={active ? "secondary" : "destructive"}
      className={cn(
        "h-6 gap-1.5 px-2.5 text-xs",
        active && "bg-[#31bc86]/15 text-[#17845a] dark:bg-[#17954c]/25 dark:text-[#4fd39f]",
      )}
    >
      <span aria-hidden className="size-1.5 rounded-full bg-current" />
      {active ? activeLabel : inactiveLabel}
    </Badge>
  );
}

export function AdminTag({ children }: { children: ReactNode }) {
  return (
    <Badge variant="outline" className="h-6 px-2.5 text-xs capitalize">
      {children}
    </Badge>
  );
}
