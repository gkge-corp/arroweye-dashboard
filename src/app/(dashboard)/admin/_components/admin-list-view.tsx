"use client";

import type { ReactNode } from "react";
import { useRouter } from "next/navigation";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { TableSearchInput } from "@/components/table-search-input";
import { cn } from "@/lib/utils";
import type { AdminPage } from "@/types/admin";
import { AdminPagination } from "./admin-pagination";

export interface AdminColumn<T> {
  header: string;
  cell: (row: T) => ReactNode;
  className?: string;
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

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-3">
        <TableSearchInput value={search} onChange={onSearchChange} placeholder={searchPlaceholder} />
        {filters}
        {actions && <div className="ml-auto">{actions}</div>}
      </div>

      <div
        className={cn(
          "rounded-xl border border-border transition-opacity",
          isFetching && !isLoading && "opacity-60",
        )}
      >
        <Table>
          <TableHeader>
            <TableRow>
              {columns.map((column) => (
                <TableHead key={column.header} className={column.className}>
                  {column.header}
                </TableHead>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading &&
              Array.from({ length: LOADING_ROWS }, (_, index) => (
                <TableRow key={index}>
                  {columns.map((column) => (
                    <TableCell key={column.header}>
                      <Skeleton className="h-4 w-24" />
                    </TableCell>
                  ))}
                </TableRow>
              ))}

            {!isLoading && data?.results.length === 0 && (
              <TableRow>
                <TableCell colSpan={columns.length} className="py-16 text-center text-muted-foreground">
                  Nothing matches these filters.
                </TableCell>
              </TableRow>
            )}

            {data?.results.map((row) => (
              <TableRow
                key={rowKey(row)}
                onClick={() => router.push(rowHref(row))}
                className="cursor-pointer"
              >
                {columns.map((column) => (
                  <TableCell key={column.header} className={column.className}>
                    {column.cell(row)}
                  </TableCell>
                ))}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      {data && (
        <AdminPagination page={data.page} pages={data.pages} count={data.count} onPageChange={onPageChange} />
      )}
    </div>
  );
}
