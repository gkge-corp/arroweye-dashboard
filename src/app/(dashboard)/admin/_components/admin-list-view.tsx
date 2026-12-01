"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Table, type TableHeader, type TableRow } from "@/components/campaigns/table";
import { Skeleton } from "@/components/ui/skeleton";
import { TableSearchInput } from "@/components/table-search-input";
import { cn } from "@/lib/utils";
import type { AdminPage } from "@/types/admin";
import { AdminPagination } from "./admin-pagination";

export interface AdminColumn<T> {
  header: string;
  cell: (row: T) => ReactNode;
}

interface AdminListViewProps<T> {
  searchPlaceholder: string;
  search: string;
  onSearchChange: (value: string) => void;
  filters?: ReactNode;
  actions?: ReactNode;
  columns: AdminColumn<T>[];
  data: AdminPage<T> | undefined;
  isLoading: boolean;
  isFetching: boolean;
  rowKey: (row: T) => string | number;
  rowHref: (row: T) => string;
  onPageChange: (page: number) => void;
}

const LOADING_ROWS = 8;

const toHeaders = <T,>(columns: AdminColumn<T>[]): TableHeader[] =>
  columns.map((column) => ({
    content: column.header,
    className: "whitespace-nowrap",
  }));

const skeletonRows = (columnCount: number): TableRow[] =>
  Array.from({ length: LOADING_ROWS }, (_, rowIndex) => ({
    id: `admin-skeleton-${rowIndex}`,
    data: Array.from({ length: columnCount }, (_, columnIndex) => (
      <Skeleton
        key={columnIndex}
        aria-hidden="true"
        className={cn(
          "h-5 max-w-full",
          columnIndex === 0 ? "w-36 bg-white/35" : "w-24 bg-muted-foreground/20",
        )}
      />
    )),
  }));

export function AdminListView<T>({
  searchPlaceholder,
  search,
  onSearchChange,
  filters,
  actions,
  columns,
  data,
  isLoading,
  isFetching,
  rowKey,
  rowHref,
  onPageChange,
}: AdminListViewProps<T>) {
  const router = useRouter();

  const rows: TableRow[] = isLoading
    ? skeletonRows(columns.length)
    : (data?.results ?? []).map((row) => ({
        id: rowKey(row),
        onClick: () => router.push(rowHref(row)),
        data: columns.map((column, index) =>
          // The first cell is a real link so rows can be opened from the keyboard.
          index === 0 ? (
            <Link href={rowHref(row)} onClick={(event) => event.stopPropagation()} className="outline-none focus-visible:underline">
              {column.cell(row)}
            </Link>
          ) : (
            column.cell(row)
          ),
        ),
      }));

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-[10px]">
        <TableSearchInput value={search} onChange={onSearchChange} placeholder={searchPlaceholder} className="grow sm:max-w-sm" />
        {filters}
        {actions && <div className="ml-auto">{actions}</div>}
      </div>

      <div className={cn("transition-opacity", isFetching && !isLoading && "opacity-60")}>
        <Table
          className="lg:overflow-x-auto"
          highlightFirstCell
          headers={toHeaders(columns)}
          rows={rows}
          emptyState={<p className="py-12 text-base">Nothing matches these filters.</p>}
        />
      </div>

      {data && data.pages > 0 && (
        <AdminPagination page={data.page} pages={data.pages} count={data.count} onPageChange={onPageChange} />
      )}
    </div>
  );
}
