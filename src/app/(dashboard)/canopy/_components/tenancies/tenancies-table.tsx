import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { cn } from "@/lib/utils";
import type { CanopyTenancy, CanopyTenancyFields } from "@/types/canopy";
import { TenancyCell, type CellOptions } from "./tenancy-cell";
import { TENANCY_COLUMNS } from "./tenancy-columns";

// The tenant stays in view while the rest scrolls sideways.
const PINNED = "sticky left-0 z-10 bg-white shadow-[1px_0_0_0_var(--color-zinc-200)] dark:bg-zinc-950 dark:shadow-[1px_0_0_0_var(--color-zinc-800)]";

interface TenanciesTableProps {
  tenancies: CanopyTenancy[];
  options: CellOptions;
  onEdit?: (id: number, changes: Partial<CanopyTenancyFields>) => void;
}

export function TenanciesTable({ tenancies, options, onEdit }: TenanciesTableProps) {
  return (
    <div className="overflow-hidden rounded-lg border">
      <Table className="text-[13px]">
        <TableHeader className="bg-muted/50">
          <TableRow className="hover:bg-transparent">
            {TENANCY_COLUMNS.map(({ field, label, width }, index) => (
              <TableHead key={field} className={cn("h-9 px-3 text-xs text-muted-foreground", width, index === 0 && cn(PINNED, "z-20"))}>
                {label}
              </TableHead>
            ))}
          </TableRow>
        </TableHeader>
        <TableBody>
          {tenancies.map((tenancy) => (
            <TableRow key={tenancy.id} className="hover:bg-transparent">
              {TENANCY_COLUMNS.map((column, index) => (
                <TableCell key={column.field} className={cn("border-l p-0 align-top first:border-l-0", index === 0 && cn(PINNED, "font-medium"))}>
                  <TenancyCell column={column} tenancy={tenancy} options={options} onEdit={onEdit} />
                </TableCell>
              ))}
            </TableRow>
          ))}
          {!tenancies.length && (
            <TableRow>
              <TableCell colSpan={TENANCY_COLUMNS.length} className="h-24 px-3 text-muted-foreground">
                No tenancies match.
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>
    </div>
  );
}
