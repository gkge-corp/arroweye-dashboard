"use client";

import { Check, ChevronDown } from "lucide-react";
import { useState } from "react";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { cn } from "@/lib/utils";
import { inputClassName } from "./field-classes";

interface ProjectOption {
  id: number;
  title: string;
  code?: string | null;
}

interface ProjectPickerProps {
  options: ProjectOption[];
  selectedIds: number[];
  onToggle: (id: number) => void;
  className?: string;
}

export function ProjectPicker({ options, selectedIds, onToggle, className = inputClassName }: ProjectPickerProps) {
  const [search, setSearch] = useState("");
  const query = search.trim().toLowerCase();
  const matches = options.filter(
    (option) => !query || option.title.toLowerCase().includes(query) || option.code?.toLowerCase().includes(query),
  );

  return (
    <Popover onOpenChange={(open) => !open && setSearch("")}>
      <PopoverTrigger asChild>
        <button type="button" className={cn(className, "flex items-center justify-between gap-2 text-left")}>
          <span className={selectedIds.length === 0 ? "text-zinc-400" : undefined}>
            {selectedIds.length === 0
              ? "Choose projects"
              : `${selectedIds.length} project${selectedIds.length === 1 ? "" : "s"}`}
          </span>
          <ChevronDown className="size-4 text-zinc-400" />
        </button>
      </PopoverTrigger>
      <PopoverContent align="start" className="w-80 gap-2 p-2">
        <input
          autoFocus
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search campaigns"
          className={cn(inputClassName, "h-9")}
        />
        <ul className="max-h-72 overflow-y-auto">
          {matches.length === 0 && <li className="px-2 py-3 text-center text-[13px] text-zinc-500">No matching campaigns</li>}
          {matches.map((option) => {
            const selected = selectedIds.includes(option.id);
            return (
              <li key={option.id}>
                <button
                  type="button"
                  onClick={() => onToggle(option.id)}
                  className="flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-left text-[13px] hover:bg-zinc-100 dark:hover:bg-zinc-800"
                >
                  <span
                    className={cn(
                      "flex size-4 shrink-0 items-center justify-center rounded border",
                      selected ? "border-zinc-900 bg-zinc-900 text-white dark:border-zinc-100 dark:bg-zinc-100 dark:text-zinc-900" : "border-zinc-300 dark:border-zinc-600",
                    )}
                  >
                    {selected && <Check className="size-3" />}
                  </span>
                  <span className="flex-1 truncate">{option.title}</span>
                  <span className="text-[11px] tabular-nums text-zinc-400">{option.code}</span>
                </button>
              </li>
            );
          })}
        </ul>
      </PopoverContent>
    </Popover>
  );
}
