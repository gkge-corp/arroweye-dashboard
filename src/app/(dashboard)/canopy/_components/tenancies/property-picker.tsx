"use client";

import { Check, ChevronDown, Plus } from "lucide-react";
import { useState } from "react";
import { inputClassName } from "@/app/(dashboard)/chaser/_components/field-classes";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { cn } from "@/lib/utils";

const ROW = "flex min-h-9 w-full items-center gap-2 rounded-md px-2 py-1.5 text-left text-[13px] outline-none hover:bg-zinc-100 focus-visible:bg-zinc-100 dark:hover:bg-zinc-800 dark:focus-visible:bg-zinc-800";

interface PropertyPickerProps {
  id: string;
  value: string;
  properties: string[];
  /** Whether a name that isn't listed can be added. */
  canAdd: boolean;
  isInvalid: boolean;
  onChange: (name: string) => void;
}

export function PropertyPicker({ id, value, properties, canAdd, isInvalid, onChange }: PropertyPickerProps) {
  const [isOpen, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const typed = search.trim();
  const matches = properties.filter((name) => name.toLowerCase().includes(typed.toLowerCase()));
  const isNew = canAdd && !!typed && !properties.some((name) => name.toLowerCase() === typed.toLowerCase());

  const toggle = (open: boolean) => {
    setSearch("");
    setOpen(open);
  };
  const pick = (name: string) => {
    onChange(name);
    toggle(false);
  };

  return (
    <Popover open={isOpen} onOpenChange={toggle}>
      <PopoverTrigger asChild>
        <button id={id} type="button" aria-invalid={isInvalid} className={cn(inputClassName, "flex items-center justify-between gap-2 text-left aria-invalid:border-red-500")}>
          <span className={cn("truncate", !value && "text-zinc-400")}>{value || "Pick a property"}</span>
          <ChevronDown className="size-4 shrink-0 text-zinc-400" />
        </button>
      </PopoverTrigger>
      <PopoverContent align="start" collisionPadding={16} className="w-[var(--radix-popover-trigger-width)] gap-2 p-2">
        <input
          autoFocus
          aria-label={canAdd ? "Search, or type a new name" : "Search properties"}
          placeholder={canAdd ? "Search, or type a new name" : "Search properties"}
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          onKeyDown={(event) => {
            if (event.key !== "Enter") return;
            event.preventDefault();
            if (matches.length === 1) pick(matches[0]);
            else if (isNew && !matches.length) pick(typed);
          }}
          className={cn(inputClassName, "h-9 text-[13px]")}
        />
        <div className="max-h-56 overflow-y-auto">
          {matches.map((name) => (
            <button key={name} type="button" aria-pressed={name === value} onClick={() => pick(name)} className={ROW}>
              <span className="min-w-0 flex-1">{name}</span>
              {name === value && <Check className="size-4 shrink-0" />}
            </button>
          ))}
          {isNew && (
            <button type="button" onClick={() => pick(typed)} className={cn(ROW, "font-medium")}>
              <Plus className="size-4 shrink-0" />
              <span className="min-w-0 flex-1 break-words">Add “{typed}”</span>
            </button>
          )}
          {!matches.length && !isNew && <p className="px-2 py-3 text-center text-[13px] text-zinc-500">No matching properties</p>}
        </div>
      </PopoverContent>
    </Popover>
  );
}
