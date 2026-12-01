"use client";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";

export interface AdminOption {
  value: string;
  label: string;
}

// Radix items can't use "" as a value, so the "All" filter option maps to this.
const ALL_VALUE = "__all__";

// Radix Select picks on pointer-up and closes, so the click that follows lands on
// whatever sits under the list (a table row, a switch). Drop that one click.
function swallowNextClick() {
  const stop = (event: MouseEvent) => {
    event.stopPropagation();
    event.preventDefault();
  };
  window.addEventListener("click", stop, { capture: true, once: true });
  window.setTimeout(
    () => window.removeEventListener("click", stop, { capture: true }),
    100,
  );
}

export function AdminSelect({
  id,
  value,
  options,
  onChange,
  disabled,
  className,
  "aria-label": ariaLabel,
}: {
  id?: string;
  value: string;
  options: AdminOption[];
  onChange: (value: string) => void;
  disabled?: boolean;
  className?: string;
  "aria-label"?: string;
}) {
  return (
    <Select
      value={value || ALL_VALUE}
      onValueChange={(next) => {
        swallowNextClick();
        onChange(next === ALL_VALUE ? "" : next);
      }}
      disabled={disabled}
    >
      <SelectTrigger
        id={id}
        aria-label={ariaLabel}
        className={cn("border-input bg-background shadow-none", className)}
      >
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {options.map((option) => (
          <SelectItem
            key={option.value || ALL_VALUE}
            value={option.value || ALL_VALUE}
          >
            {option.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

interface AdminFilterSelectProps {
  label: string;
  value: string;
  options: AdminOption[];
  onChange: (value: string) => void;
}

export function AdminFilterSelect({ label, value, options, onChange }: AdminFilterSelectProps) {
  return (
    <AdminSelect
      aria-label={label}
      value={value}
      options={[{ value: "", label: `All ${label.toLowerCase()}` }, ...options]}
      onChange={onChange}
      className="h-11 w-auto min-w-36 gap-2 rounded-full pl-4"
    />
  );
}

export const YES_NO_OPTIONS: AdminOption[] = [
  { value: "true", label: "Yes" },
  { value: "false", label: "No" },
];

export const ACTIVE_OPTIONS: AdminOption[] = [
  { value: "true", label: "Active" },
  { value: "false", label: "Inactive" },
];
