"use client";

import { format, parseISO } from "date-fns";
import { CalendarDays, X } from "lucide-react";
import { useState } from "react";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { cn } from "@/lib/utils";
import { inputClassName } from "./field-classes";

interface DatePickerProps {
  id?: string;
  /** ISO date (yyyy-MM-dd), or "" for none. */
  value: string;
  onChange: (value: string) => void;
  /** Earliest day that can be picked, as an ISO date. */
  min?: string;
  placeholder?: string;
  clearable?: boolean;
  disabled?: boolean;
  /** Lets the month and year be picked from lists, for dates far from today. */
  hasYearPicker?: boolean;
  className?: string;
}

export function DatePicker({ id, value, onChange, min, placeholder = "Pick a date", clearable, disabled, hasYearPicker, className }: DatePickerProps) {
  const [open, setOpen] = useState(false);
  const selected = value ? parseISO(value) : undefined;

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <div className="relative">
        <PopoverTrigger asChild disabled={disabled}>
          <button id={id} type="button" className={cn(inputClassName, "flex items-center gap-2 text-left", className)}>
            <CalendarDays className="size-4 shrink-0 text-zinc-400" />
            <span className={cn("flex-1 truncate", !selected && "text-zinc-400")}>
              {selected ? format(selected, "d MMM yyyy") : placeholder}
            </span>
          </button>
        </PopoverTrigger>
        {clearable && selected && !disabled && (
          <button
            type="button"
            onClick={() => onChange("")}
            aria-label="Clear date"
            className="absolute right-2 top-1/2 -translate-y-1/2 rounded-full p-1 text-zinc-400 hover:bg-zinc-100 hover:text-zinc-700 dark:hover:bg-zinc-700"
          >
            <X className="size-3.5" />
          </button>
        )}
      </div>
      <PopoverContent align="start" className="w-auto p-0">
        <Calendar
          mode="single"
          selected={selected}
          defaultMonth={selected ?? (min ? parseISO(min) : undefined)}
          {...(hasYearPicker && { captionLayout: "dropdown", startMonth: new Date(2010, 0), endMonth: new Date(2050, 11) })}
          disabled={min ? { before: parseISO(min) } : undefined}
          onSelect={(date) => {
            if (!date) return;
            onChange(format(date, "yyyy-MM-dd"));
            setOpen(false);
          }}
          className="[--cell-size:--spacing(9)]"
        />
      </PopoverContent>
    </Popover>
  );
}
