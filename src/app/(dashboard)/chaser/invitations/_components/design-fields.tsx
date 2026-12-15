"use client";

import { useState, type ReactNode } from "react";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";

import { PxInput } from "./design-box-input";

const HEX_PATTERN = /^#[0-9a-f]{6}$/i;

function FieldRow({
  id,
  label,
  children,
}: {
  id?: string;
  label: string;
  children: ReactNode;
}) {
  return (
    <div className="flex items-center justify-between gap-3">
      <label htmlFor={id} className="text-sm text-foreground">
        {label}
      </label>
      {children}
    </div>
  );
}

export function ColorField({
  id,
  label,
  value,
  disabled,
  onChange,
}: {
  id: string;
  label: string;
  value: string;
  disabled: boolean;
  onChange: (value: string) => void;
}) {
  // Holds a half-typed hex until it's valid; the saved colour shows otherwise.
  const [typed, setTyped] = useState<string | null>(null);

  return (
    <FieldRow id={id} label={label}>
      <div className="flex h-9 items-center gap-2 rounded-lg border border-border px-2">
        <input
          type="color"
          aria-label={`${label} colour picker`}
          value={value}
          disabled={disabled}
          onChange={(event) => onChange(event.target.value)}
          className="size-6 cursor-pointer rounded border-0 bg-transparent p-0 disabled:cursor-not-allowed"
        />
        <input
          id={id}
          value={typed !== null && !HEX_PATTERN.test(typed) ? typed : value}
          disabled={disabled}
          maxLength={7}
          spellCheck={false}
          onChange={(event) => {
            const next = event.target.value.trim();
            setTyped(next);
            if (HEX_PATTERN.test(next)) onChange(next.toLowerCase());
          }}
          onBlur={() => setTyped(null)}
          className="w-[4.5rem] bg-transparent font-mono text-xs uppercase outline-none"
        />
      </div>
    </FieldRow>
  );
}

export function SelectField<T extends string | number>({
  id,
  label,
  value,
  options,
  disabled,
  onChange,
}: {
  id: string;
  label: string;
  value: T;
  options: { value: T; label: string }[];
  disabled: boolean;
  onChange: (value: T) => void;
}) {
  return (
    <FieldRow id={id} label={label}>
      <Select
        value={String(value)}
        disabled={disabled}
        onValueChange={(next) => {
          const option = options.find((candidate) => String(candidate.value) === next);
          if (option) onChange(option.value);
        }}
      >
        <SelectTrigger id={id} className="h-9 w-40 rounded-lg text-xs shadow-none">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {options.map((option) => (
            <SelectItem key={option.value} value={String(option.value)} className="text-xs">
              {option.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </FieldRow>
  );
}

/** A small row of buttons for a short list of choices. */
export function ChoiceField<T extends string>({
  label,
  value,
  options,
  disabled,
  onChange,
}: {
  label: string;
  value: T;
  options: { value: T; label: string }[];
  disabled: boolean;
  onChange: (value: T) => void;
}) {
  return (
    <FieldRow label={label}>
      <div role="group" aria-label={label} className="flex rounded-lg border border-border p-0.5">
        {options.map((option) => (
          <button
            key={option.value}
            type="button"
            aria-pressed={value === option.value}
            disabled={disabled}
            onClick={() => onChange(option.value)}
            className={cn(
              "rounded-md px-2.5 py-1 text-xs font-medium transition-colors disabled:opacity-50",
              value === option.value
                ? "bg-zinc-100 text-zinc-950 dark:bg-zinc-800 dark:text-zinc-50"
                : "text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100",
            )}
          >
            {option.label}
          </button>
        ))}
      </div>
    </FieldRow>
  );
}

export function SizeField({
  label,
  value,
  min,
  max,
  disabled,
  onChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  disabled: boolean;
  onChange: (value: number) => void;
}) {
  return (
    <FieldRow label={label}>
      <PxInput
        label={label}
        value={value}
        min={min}
        max={max}
        disabled={disabled}
        className="w-24"
        onChange={onChange}
      />
    </FieldRow>
  );
}
