import type { SelectOption } from "@/app/(dashboard)/chaser/_components/option-select";
import type { CanopyTenancy, CanopyTenancyFields } from "@/types/canopy";
import { EditableCell } from "./editable-cell";
import { formatCell, isChoice, type ChoiceKind, type TenancyColumn } from "./tenancy-columns";

export type CellOptions = Record<ChoiceKind, SelectOption[]>;

interface TenancyCellProps {
  column: TenancyColumn;
  tenancy: CanopyTenancy;
  options: CellOptions;
  /** Whether an edit also goes to the register sheet. */
  changesSheet: boolean;
  /** Left out for people who may only look. */
  onEdit?: (id: number, changes: Partial<CanopyTenancyFields>) => void;
}

export function TenancyCell({ column, tenancy, options, changesSheet, onEdit }: TenancyCellProps) {
  const { field, kind } = column;
  const choices = isChoice(kind) ? options[kind] : undefined;
  const show = (value: CanopyTenancy[typeof field]) => (choices ? (choices.find((option) => option.value === (value ?? ""))?.label ?? "") : formatCell(column, value));

  if (!onEdit) {
    return <p className="line-clamp-2 px-3 py-2 break-words whitespace-normal">{show(tenancy[field]) || <span className="text-zinc-400 dark:text-zinc-600">–</span>}</p>;
  }
  return <EditableCell column={column} tenancy={tenancy} options={choices} show={show} changesSheet={changesSheet} onSave={(value) => onEdit(tenancy.id, { [field]: value })} />;
}
