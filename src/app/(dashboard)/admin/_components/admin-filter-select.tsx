"use client";

import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";

// Native selects: the Radix Select closes on pointer-up and its click then lands on the
// clickable row or switch underneath.

export interface AdminOption {
  value: string;
  label: string;
}

export function AdminNativeSelect({
  value,
  options,
  onChange,
  className,
  containerClassName,
  ...props
}: Omit<React.ComponentProps<"select">, "onChange"> & {
  value: string;
  options: AdminOption[];
  onChange: (value: string) => void;
  containerClassName?: string;
}) {
  return (
    <div className={cn("relative", containerClassName)}>
      <select
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className={cn(
          "w-full appearance-none border border-input bg-background pr-9 pl-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring/40 disabled:opacity-60",
          className,
        )}
        {...props}
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      <ChevronDown
        aria-hidden
        className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-muted-foreground"
      />
    </div>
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
    <AdminNativeSelect
      aria-label={label}
      value={value}
      options={[{ value: "", label: `All ${label.toLowerCase()}` }, ...options]}
      onChange={onChange}
      className="h-11 min-w-36 rounded-full pl-4"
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
