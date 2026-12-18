"use client";

import { useTable, type ColumnFiltersState, type SortingState } from "@tanstack/react-table";
import { Search } from "lucide-react";
import { useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { cn } from "@/lib/utils";
import type { InvitationGuest } from "@/types/chaser-invitations";
import { inputClassName } from "../../_components/field-classes";
import { OptionSelect } from "../../_components/option-select";
import { guestColumns, guestTableFeatures, RSVP_LABELS } from "./guest-columns";
import type { GuestSendOptions } from "./guest-send-menu";

const PAGE_SIZE = 10;
const RSVP_OPTIONS = [{ value: "", label: "All replies" }, ...Object.entries(RSVP_LABELS).map(([value, label]) => ({ value, label }))];

interface GuestsTableProps extends GuestSendOptions {
  guests: InvitationGuest[];
  /** Buttons beside the filters. */
  children?: React.ReactNode;
}

export function GuestsTable({ guests, canInvite, canRemind, canThank, onSend, children }: GuestsTableProps) {
  const [sorting, setSorting] = useState<SortingState>([]);
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([]);
  const columns = useMemo(() => guestColumns({ canInvite, canRemind, canThank, onSend }), [canInvite, canRemind, canThank, onSend]);

  const table = useTable({
    features: guestTableFeatures,
    data: guests,
    columns,
    getRowId: (guest) => guest.email,
    onSortingChange: setSorting,
    onColumnFiltersChange: setColumnFilters,
    initialState: { pagination: { pageIndex: 0, pageSize: PAGE_SIZE } },
    // Sending reloads the guests; stay on the page the person was working through.
    autoResetPageIndex: false,
    state: { sorting, columnFilters },
  });

  const filterValue = (columnId: string) => (table.getColumn(columnId)?.getFilterValue() as string) ?? "";
  const setFilter = (columnId: string, value: string) => {
    table.getColumn(columnId)?.setFilterValue(value);
    table.setPageIndex(0);
  };

  const { rows } = table.getRowModel();
  const total = table.getFilteredRowModel().rows.length;
  const firstRow = table.state.pagination.pageIndex * PAGE_SIZE + 1;

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-2">
        <div className="relative w-full sm:w-56">
          <Search className="pointer-events-none absolute left-2.5 top-1/2 size-3.5 -translate-y-1/2 text-zinc-400" />
          <input
            type="search"
            aria-label="Search guests"
            placeholder="Search guests"
            value={filterValue("email")}
            onChange={(event) => setFilter("email", event.target.value)}
            className={cn(inputClassName, "h-8 pl-8 text-[13px]")}
          />
        </div>
        <OptionSelect
          aria-label="Filter by reply"
          value={filterValue("rsvp")}
          onChange={(value) => setFilter("rsvp", value)}
          options={RSVP_OPTIONS}
          className="h-8 w-32 text-[13px]"
        />
        {children && <div className="flex flex-wrap gap-2 sm:ml-auto">{children}</div>}
      </div>

      <div className="overflow-hidden rounded-lg border">
        <Table className="min-w-xl text-[13px]">
          <TableHeader className="bg-muted/50">
            {table.getHeaderGroups().map((headerGroup) => (
              <TableRow key={headerGroup.id} className="hover:bg-transparent">
                {headerGroup.headers.map((header) => (
                  <TableHead key={header.id} className="h-9 px-3 text-xs text-muted-foreground">
                    {header.isPlaceholder ? null : <table.FlexRender header={header} />}
                  </TableHead>
                ))}
              </TableRow>
            ))}
          </TableHeader>
          <TableBody>
            {rows.length ? (
              rows.map((row) => (
                <TableRow key={row.id}>
                  {row.getAllCells().map((cell) => (
                    <TableCell key={cell.id} className="px-3 first:w-full first:max-w-0">
                      <table.FlexRender cell={cell} />
                    </TableCell>
                  ))}
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={columns.length} className="h-24 text-center text-muted-foreground">
                  No guests match.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      {total > PAGE_SIZE && (
        <div className="flex items-center justify-between gap-2">
          <p className="text-[12px] text-muted-foreground">
            {firstRow}–{firstRow + rows.length - 1} of {total}
          </p>
          <div className="flex gap-2">
            <Button variant="outline" size="lg" disabled={!table.getCanPreviousPage()} onClick={() => table.previousPage()}>
              Previous
            </Button>
            <Button variant="outline" size="lg" disabled={!table.getCanNextPage()} onClick={() => table.nextPage()}>
              Next
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
