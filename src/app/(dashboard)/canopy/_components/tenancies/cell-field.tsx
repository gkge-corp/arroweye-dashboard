import { format, parseISO } from "date-fns";
import { Check } from "lucide-react";
import { inputClassName, textareaClassName } from "@/app/(dashboard)/chaser/_components/field-classes";
import type { SelectOption } from "@/app/(dashboard)/chaser/_components/option-select";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { cn } from "@/lib/utils";
import type { TenancyColumn } from "./tenancy-columns";

interface CellFieldProps {
  column: TenancyColumn;
  value: string;
  /** What can be picked, for a cell that isn't typed into. */
  options?: SelectOption[];
  isInvalid: boolean;
  onChange: (value: string) => void;
}

/** The control for one kind of cell. */
export function CellField({ column: { kind, label }, value, options, isInvalid, onChange }: CellFieldProps) {
  if (options) {
    return (
      <div role="group" aria-label={label} className="-mx-1 max-h-60 overflow-y-auto">
        {options.map((option) => (
          <button
            key={option.value}
            type="button"
            autoFocus={option.value === value}
            aria-pressed={option.value === value}
            onClick={() => onChange(option.value)}
            className={cn(
              "flex min-h-9 w-full items-center justify-between gap-3 rounded-md px-3 py-1.5 text-left text-[13px] outline-none hover:bg-zinc-100 focus-visible:ring-2 focus-visible:ring-brand-500/40 focus-visible:ring-inset dark:hover:bg-zinc-800",
              option.value === value && "bg-zinc-100 font-medium dark:bg-zinc-800",
            )}
          >
            {option.label}
            {option.value === value && <Check className="size-4 shrink-0" />}
          </button>
        ))}
      </div>
    );
  }

  if (kind === "date") {
    const selected = value ? parseISO(value) : undefined;
    return (
      <div>
        <Calendar
          mode="single"
          captionLayout="dropdown"
          startMonth={new Date(2010, 0)}
          endMonth={new Date(2050, 11)}
          selected={selected}
          defaultMonth={selected}
          onSelect={(date) => date && onChange(format(date, "yyyy-MM-dd"))}
          className="mx-auto p-0 [--cell-size:--spacing(9)]"
        />
        {value && (
          <Button type="button" variant="ghost" size="lg" className="mt-1" onClick={() => onChange("")}>
            Clear date
          </Button>
        )}
      </div>
    );
  }

  const field = {
    autoFocus: true,
    "aria-label": label,
    "aria-invalid": isInvalid,
    value,
    onChange: (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => onChange(event.target.value),
    // Short values are usually replaced, long ones added to.
    onFocus: ({ target }: React.FocusEvent<HTMLInputElement | HTMLTextAreaElement>) => target.setSelectionRange(kind === "long" ? value.length : 0, value.length),
  };
  if (kind === "long") return <textarea rows={4} className={cn(textareaClassName, "text-[13px]")} {...field} />;
  return <input type="text" inputMode={kind === "amount" ? "decimal" : kind === "year" ? "numeric" : undefined} className={cn(inputClassName, "text-[13px]")} {...field} />;
}
