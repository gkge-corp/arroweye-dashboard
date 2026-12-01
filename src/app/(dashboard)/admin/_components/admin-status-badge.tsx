import { Badge } from "@/components/ui/badge";

export function AdminStatusBadge({ active, activeLabel = "Active", inactiveLabel = "Inactive" }: {
  active: boolean;
  activeLabel?: string;
  inactiveLabel?: string;
}) {
  return (
    <Badge variant={active ? "secondary" : "destructive"}>{active ? activeLabel : inactiveLabel}</Badge>
  );
}
