"use client";

import { Check, type LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

interface AnswerOptionProps {
  value: string;
  label: string;
  hint: string;
  icon: LucideIcon;
  isSelected: boolean;
  onSelect: () => void;
  /** The fields this answer needs, shown inside the card once it's picked. */
  children?: React.ReactNode;
}

export function AnswerOption({ value, label, hint, icon: Icon, isSelected, onSelect, children }: AnswerOptionProps) {
  return (
    <div
      className={cn(
        "rounded-xl border transition-[border-color,box-shadow] has-[input:focus-visible]:ring-4 has-[input:focus-visible]:ring-brand-500/25",
        isSelected
          ? "border-brand-500 ring-1 ring-brand-500"
          : "border-zinc-200 hover:border-zinc-300 dark:border-zinc-700 dark:hover:border-zinc-600",
      )}
    >
      <label className="flex cursor-pointer items-center gap-3 p-3">
        <input type="radio" name="answer" value={value} checked={isSelected} onChange={onSelect} className="sr-only" />
        <span
          className={cn(
            "flex size-10 shrink-0 items-center justify-center rounded-lg",
            isSelected
              ? "bg-brand-50 text-brand-600 dark:bg-brand-500/15 dark:text-brand-300"
              : "bg-zinc-100 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300",
          )}
        >
          <Icon className="size-5" />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block text-[15px] font-medium leading-tight">{label}</span>
          <span className="mt-0.5 block text-[13px] leading-snug text-zinc-500 dark:text-zinc-400">{hint}</span>
        </span>
        {isSelected && (
          <span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-brand-500 text-white">
            <Check className="size-3" strokeWidth={3} />
          </span>
        )}
      </label>
      {isSelected && children && <div className="space-y-3 px-3 pb-3">{children}</div>}
    </div>
  );
}
