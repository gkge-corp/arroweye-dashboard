"use client";

import { inputClassName, textareaClassName } from "@/app/(dashboard)/chaser/_components/field-classes";
import { useCellEditor } from "@/hooks/canopy/use-cell-editor";
import { cn } from "@/lib/utils";
import type { CanopyTenancy } from "@/types/canopy";
import { formatCell, parseCell, tenancyName, type TenancyColumn } from "./tenancy-columns";

interface EditableCellProps {
  column: TenancyColumn;
  tenancy: CanopyTenancy;
  onSave: (value: CanopyTenancy[TenancyColumn["field"]]) => void;
}

/** A cell typed into: text, an amount or a date. */
export function EditableCell({ column, tenancy, onSave }: EditableCellProps) {
  const value = tenancy[column.field];
  const shown = formatCell(column, value);
  const isMissing = !!column.missingAs && tenancy.missing.includes(column.missingAs);
  const editor = useCellEditor({ text: value === null ? "" : String(value), parse: (typed) => parseCell(column, typed), onSave });
  const label = `${column.label} for ${tenancyName(tenancy)}`;

  if (editor.isEditing) {
    return (
      <div className="p-1">
        {column.kind === "long" ? (
          <textarea rows={3} aria-label={label} className={cn(textareaClassName, "text-[13px]")} {...editor.inputProps} />
        ) : (
          <input
            type={column.kind === "date" ? "date" : "text"}
            inputMode={column.kind === "amount" ? "decimal" : column.kind === "year" ? "numeric" : undefined}
            aria-label={label}
            className={cn(inputClassName, "h-8 px-2 text-[13px]")}
            {...editor.inputProps}
          />
        )}
        {editor.error && (
          <p role="alert" className="px-1 pt-1 text-[12px] text-red-600 dark:text-red-400">
            {editor.error}
          </p>
        )}
      </div>
    );
  }

  return (
    <button
      ref={editor.triggerRef}
      type="button"
      aria-label={`${label}: ${shown || "blank"}. Edit`}
      onClick={editor.start}
      className={cn(
        "flex min-h-10 w-full items-center px-3 py-2 text-left outline-none hover:bg-zinc-100 focus-visible:ring-2 focus-visible:ring-brand-500/40 focus-visible:ring-inset dark:hover:bg-zinc-800",
        column.kind === "amount" && "tabular-nums",
      )}
    >
      {shown ? (
        <span className={cn("line-clamp-2 break-words whitespace-normal", isMissing && "text-amber-700 dark:text-amber-400")}>{shown}</span>
      ) : (
        <span className={isMissing ? "text-amber-700 dark:text-amber-400" : "text-zinc-400 dark:text-zinc-600"}>{isMissing ? "Add" : "–"}</span>
      )}
    </button>
  );
}
