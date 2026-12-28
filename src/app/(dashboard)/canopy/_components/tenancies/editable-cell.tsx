"use client";

import { ChevronDown, Maximize2 } from "lucide-react";
import { useRef, useState } from "react";
import type { SelectOption } from "@/app/(dashboard)/chaser/_components/option-select";
import { cn } from "@/lib/utils";
import type { CanopyTenancy } from "@/types/canopy";
import { CellEditor } from "./cell-editor";
import { tenancyName, type TenancyColumn } from "./tenancy-columns";

interface EditableCellProps {
  column: TenancyColumn;
  tenancy: CanopyTenancy;
  /** What can be picked, for a cell that isn't typed into. */
  options?: SelectOption[];
  show: (value: CanopyTenancy[TenancyColumn["field"]]) => string;
  changesSheet: boolean;
  onSave: (value: CanopyTenancy[TenancyColumn["field"]]) => void;
}

/** A cell that opens into a card to edit. The card is only built while open, which keeps a full table quick. */
export function EditableCell({ column, tenancy, options, show, changesSheet, onSave }: EditableCellProps) {
  const [isOpen, setOpen] = useState(false);
  const cellRef = useRef<HTMLButtonElement>(null);
  const shown = show(tenancy[column.field]);
  const isMissing = !!column.missingAs && tenancy.missing.includes(column.missingAs);
  const Icon = options ? ChevronDown : Maximize2;

  return (
    <>
      <button
        ref={cellRef}
        type="button"
        aria-haspopup="dialog"
        aria-expanded={isOpen}
        aria-label={`${column.label} for ${tenancyName(tenancy)}: ${shown || "blank"}. Edit`}
        onClick={() => setOpen(true)}
        className={cn(
          "group/cell flex min-h-10 w-full items-center justify-between gap-2 px-3 py-2 text-left outline-none hover:bg-zinc-100 focus-visible:ring-2 focus-visible:ring-brand-500/40 focus-visible:ring-inset dark:hover:bg-zinc-800",
          column.kind === "amount" && "tabular-nums",
          isOpen && "bg-zinc-100 ring-2 ring-brand-500/40 ring-inset dark:bg-zinc-800",
        )}
      >
        <span className={cn("line-clamp-2 min-w-0 break-words whitespace-normal", isMissing ? "text-amber-700 dark:text-amber-400" : !shown && "text-zinc-400 dark:text-zinc-600")}>
          {shown || (isMissing ? "Add" : "–")}
        </span>
        <Icon className={cn("size-3.5 shrink-0 text-zinc-400", !options && "opacity-0 group-hover/cell:opacity-100 group-focus-visible/cell:opacity-100")} />
      </button>
      {isOpen && (
        <CellEditor
          column={column}
          tenancy={tenancy}
          options={options}
          show={show}
          anchorRef={cellRef}
          changesSheet={changesSheet}
          onSave={onSave}
          onClose={() => setOpen(false)}
        />
      )}
    </>
  );
}
