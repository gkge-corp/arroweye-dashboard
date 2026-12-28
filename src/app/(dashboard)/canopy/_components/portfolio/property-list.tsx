"use client";

import { Search } from "lucide-react";
import Link from "next/link";
import { inputClassName } from "@/app/(dashboard)/chaser/_components/field-classes";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { usePropertySearch } from "@/hooks/canopy/use-property-search";
import { describeProperty, formatNaira } from "@/lib/canopy/format";
import { cn } from "@/lib/utils";
import type { CanopyPropertyLine } from "@/types/canopy-reports";
import { ReportSection } from "../reports/report-section";

const PINNED = "sticky left-0 z-10 bg-white shadow-[1px_0_0_0_var(--color-zinc-200)] dark:bg-zinc-950 dark:shadow-[1px_0_0_0_var(--color-zinc-800)]";

const COLUMNS: { label: string; valueOf: (property: CanopyPropertyLine) => string | number }[] = [
  { label: "Occupied", valueOf: ({ occupied, units }) => `${occupied} of ${units}` },
  { label: "Occupancy", valueOf: ({ occupancy_rate }) => (occupancy_rate === null ? "–" : `${occupancy_rate}%`) },
  { label: "Annual rent", valueOf: ({ annual_rent }) => formatNaira(annual_rent) },
  { label: "Rent collected", valueOf: ({ rent_collected }) => formatNaira(rent_collected) },
  { label: "Expenses", valueOf: ({ operating_expenses }) => formatNaira(operating_expenses) },
  { label: "Net income", valueOf: ({ net_operating_income }) => (net_operating_income === null ? "–" : formatNaira(net_operating_income)) },
  { label: "Open repairs", valueOf: ({ open_repairs }) => open_repairs },
  { label: "Repair spend", valueOf: ({ repair_spend }) => formatNaira(repair_spend) },
];

export function PropertyList({ properties, hrefOf }: { properties: CanopyPropertyLine[]; hrefOf: (id: number) => string }) {
  const { search, setSearch, shown } = usePropertySearch(properties);

  return (
    <ReportSection
      title="Properties"
      description="Open one for its units, tenants, rent and repairs."
      action={
        <div className="relative w-full sm:w-60">
          <Search className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-zinc-400" />
          <input
            type="search"
            aria-label="Search properties"
            placeholder="Search name, address or ID"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            className={cn(inputClassName, "h-8 pl-8 text-[13px]")}
          />
        </div>
      }
    >
      <div className="overflow-hidden rounded-lg border">
        <Table className="text-[13px]">
          <TableHeader className="bg-muted/50">
            <TableRow className="hover:bg-transparent">
              <TableHead className={cn("h-9 min-w-40 px-3 text-xs text-muted-foreground", PINNED, "z-20")}>Property</TableHead>
              {COLUMNS.map(({ label }) => (
                <TableHead key={label} className="h-9 px-3 text-right text-xs whitespace-nowrap text-muted-foreground">
                  {label}
                </TableHead>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody>
            {shown.map((property) => (
              <TableRow key={property.id} className="group">
                <TableCell className={cn("p-0", PINNED)}>
                  <Link
                    href={hrefOf(property.id)}
                    className="block max-w-44 px-3 py-2.5 whitespace-normal outline-none focus-visible:ring-2 focus-visible:ring-brand-500/40 focus-visible:ring-inset sm:max-w-72"
                  >
                    <span className="block font-medium underline-offset-2 group-hover:underline">{property.name}</span>
                    <span className="block truncate text-[12px] text-zinc-500">{property.in_register ? describeProperty(property) : "Not on the register now"}</span>
                  </Link>
                </TableCell>
                {COLUMNS.map(({ label, valueOf }) => (
                  <TableCell key={label} className="px-3 text-right whitespace-nowrap tabular-nums">
                    {valueOf(property)}
                  </TableCell>
                ))}
              </TableRow>
            ))}
            {!shown.length && (
              <TableRow>
                <TableCell colSpan={COLUMNS.length + 1} className="h-24 px-3 text-muted-foreground">
                  No properties match.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
    </ReportSection>
  );
}
