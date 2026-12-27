import { OptionSelect, type SelectOption } from "@/app/(dashboard)/chaser/_components/option-select";
import type { CanopyTenancy, CanopyTenancyFields } from "@/types/canopy";
import { EditableCell } from "./editable-cell";
import { formatCell, tenancyName, type TenancyColumn } from "./tenancy-columns";

export interface CellOptions {
  property: SelectOption[];
  occupancy: SelectOption[];
  rent: SelectOption[];
}

interface TenancyCellProps {
  column: TenancyColumn;
  tenancy: CanopyTenancy;
  options: CellOptions;
  /** Left out for people who may only look. */
  onEdit?: (id: number, changes: Partial<CanopyTenancyFields>) => void;
}

export function TenancyCell({ column, tenancy, options, onEdit }: TenancyCellProps) {
  const { field, kind, label } = column;
  const value = tenancy[field];
  const isChoice = kind === "property" || kind === "occupancy" || kind === "rent";

  if (!onEdit) {
    const shown = isChoice ? options[kind].find((option) => option.value === (value ?? ""))?.label : formatCell(column, value);
    return <p className="line-clamp-2 px-3 py-2 break-words whitespace-normal">{shown || <span className="text-zinc-400 dark:text-zinc-600">–</span>}</p>;
  }

  const save = (next: CanopyTenancy[typeof field]) => onEdit(tenancy.id, { [field]: next });
  if (!isChoice) return <EditableCell column={column} tenancy={tenancy} onSave={save} />;
  return (
    <OptionSelect
      aria-label={`${label} for ${tenancyName(tenancy)}`}
      value={String(value ?? "")}
      options={options[kind]}
      onChange={(next) => save(next || null)}
      className="h-10 rounded-none border-0 bg-transparent px-3 text-[13px] hover:bg-zinc-100 dark:bg-transparent dark:hover:bg-zinc-800"
    />
  );
}
