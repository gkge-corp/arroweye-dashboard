"use client";

import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { cn } from "@/lib/utils";
import { inputClassName } from "./field-classes";

export interface SelectOption {
  value: string;
  label: string;
}

interface OptionSelectProps {
  value: string;
  onChange: (value: string) => void;
  options: SelectOption[];
  placeholder?: string;
  disabled?: boolean;
  className?: string;
  "aria-label"?: string;
}

// Radix Select can't hold an empty value, so a "" option (e.g. "None") goes through a stand-in.
const EMPTY = "__empty__";

export function OptionSelect({ value, onChange, options, placeholder, disabled, className, ...props }: OptionSelectProps) {
  const hasEmpty = options.some((option) => option.value === "");
  const toItem = (raw: string) => (raw === "" && hasEmpty ? EMPTY : raw);

  return (
    <Select value={toItem(value)} onValueChange={(next) => onChange(next === EMPTY ? "" : next)} disabled={disabled}>
      <SelectTrigger aria-label={props["aria-label"]} className={cn(inputClassName, "shadow-none", className)}>
        <SelectValue placeholder={placeholder} />
      </SelectTrigger>
      <SelectContent className="rounded-lg border-zinc-200 dark:border-zinc-700 dark:bg-zinc-900">
        {options.map((option) => (
          <SelectItem key={option.value} value={toItem(option.value)} className="text-[13px]">
            {option.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
