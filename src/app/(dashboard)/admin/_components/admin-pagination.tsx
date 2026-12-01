import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";

interface AdminPaginationProps {
  page: number;
  pages: number;
  count: number;
  onPageChange: (page: number) => void;
}

export function AdminPagination({ page, pages, count, onPageChange }: AdminPaginationProps) {
  return (
    <div className="flex items-center justify-between gap-4 pt-2 text-sm text-muted-foreground">
      <span>
        {count} {count === 1 ? "result" : "results"}
      </span>
      <div className="flex items-center gap-2">
        <Button
          variant="outline"
          size="icon-lg"
          className="rounded-full"
          aria-label="Previous page"
          disabled={page <= 1}
          onClick={() => onPageChange(page - 1)}
        >
          <ChevronLeft />
        </Button>
        <span className="tabular-nums">
          Page {page} of {pages}
        </span>
        <Button
          variant="outline"
          size="icon-lg"
          className="rounded-full"
          aria-label="Next page"
          disabled={page >= pages}
          onClick={() => onPageChange(page + 1)}
        >
          <ChevronRight />
        </Button>
      </div>
    </div>
  );
}
