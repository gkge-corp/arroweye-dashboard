"use client";

import { ArrowRight } from "lucide-react";
import type { SelectOption } from "@/app/(dashboard)/chaser/_components/option-select";
import { Button } from "@/components/ui/button";
import { Popover, PopoverAnchor, PopoverContent } from "@/components/ui/popover";
import { useCellEditor } from "@/hooks/canopy/use-cell-editor";
import type { CanopyTenancy } from "@/types/canopy";
import { CellField } from "./cell-field";
import { editText, parseCell, tenancyName, type TenancyColumn } from "./tenancy-columns";

interface CellEditorProps {
  column: TenancyColumn;
  tenancy: CanopyTenancy;
  options?: SelectOption[];
  /** A value as shown in the table. */
  show: (value: CanopyTenancy[TenancyColumn["field"]]) => string;
  /** The cell the card opens beside. */
  anchorRef: React.RefObject<HTMLButtonElement | null>;
  changesSheet: boolean;
  onSave: (value: CanopyTenancy[TenancyColumn["field"]]) => void;
  onClose: () => void;
}

/** A cell opened up to edit: shows the old and new value, and saves only once confirmed. */
export function CellEditor({ column, tenancy, options, show, anchorRef, changesSheet, onSave, onClose }: CellEditorProps) {
  const value = tenancy[column.field];
  const editor = useCellEditor({ text: editText(column, value), parse: (typed) => parseCell(column, typed), onSave, onClose });

  return (
    <Popover open onOpenChange={(isOpen) => !isOpen && onClose()}>
      <PopoverAnchor virtualRef={anchorRef as React.RefObject<HTMLButtonElement>} />
      <PopoverContent
        align="start"
        collisionPadding={16}
        aria-label={`Edit ${column.label} for ${tenancyName(tenancy)}`}
        className="max-h-(--radix-popover-content-available-height) w-[min(22rem,calc(100vw-2rem))] overflow-y-auto p-4 shadow-xl"
        // A stray click mustn't throw away what was typed.
        onInteractOutside={(event) => editor.isChanged && event.preventDefault()}
        onCloseAutoFocus={(event) => {
          event.preventDefault();
          anchorRef.current?.focus({ preventScroll: true });
        }}
      >
        <form
          className="grid gap-3"
          onSubmit={(event) => {
            event.preventDefault();
            editor.confirm();
          }}
          onKeyDown={(event) => {
            if (event.key !== "Enter" || event.shiftKey || event.nativeEvent.isComposing || !(event.target instanceof HTMLTextAreaElement)) return;
            event.preventDefault();
            editor.confirm();
          }}
        >
          <div>
            <h3 className="text-[14px] font-semibold">{column.label}</h3>
            <p className="text-[13px] text-zinc-500">{tenancyName(tenancy)}</p>
          </div>
          <CellField column={column} value={editor.draft} options={options} isInvalid={editor.error !== null} onChange={editor.change} />
          {editor.error && (
            <p role="alert" className="text-[13px] text-red-600 dark:text-red-400">
              {editor.error}
            </p>
          )}
          {editor.next && (
            <div className="rounded-lg bg-zinc-50 px-3 py-2 text-[13px] dark:bg-zinc-800/60">
              <p className="flex flex-wrap items-center gap-x-2 gap-y-1 break-words">
                <span className="min-w-0 text-zinc-500 line-through">{show(value) || "Blank"}</span>
                <ArrowRight className="size-3.5 shrink-0 text-zinc-400" aria-label="becomes" />
                <span className="min-w-0 font-medium">{show(editor.next.value) || "Blank"}</span>
              </p>
              {changesSheet && <p className="mt-1 text-[12px] text-zinc-500">This also changes the register sheet.</p>}
            </div>
          )}
          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" size="lg" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" size="lg" disabled={!editor.isChanged}>
              Save change
            </Button>
          </div>
        </form>
      </PopoverContent>
    </Popover>
  );
}
