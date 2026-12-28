"use client";

import { CalendarRange } from "lucide-react";
import { useState } from "react";
import { DatePicker } from "@/app/(dashboard)/chaser/_components/date-picker";
import { labelClassName } from "@/app/(dashboard)/chaser/_components/field-classes";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { formatDate } from "@/lib/canopy/format";

interface DateRangeButtonProps {
  from?: string;
  to?: string;
  onApply: (from: string, to: string) => void;
  onClear: () => void;
}

/** Narrows the report to dates of the reader's choice instead of a whole year. */
export function DateRangeButton({ from = "", to = "", onApply, onClear }: DateRangeButtonProps) {
  const [isOpen, setOpen] = useState(false);
  const [draft, setDraft] = useState({ from, to });
  const isSet = !!from && !!to;

  const toggle = (open: boolean) => {
    if (open) setDraft({ from, to });
    setOpen(open);
  };
  const finish = (action: () => void) => {
    action();
    setOpen(false);
  };

  return (
    <Popover open={isOpen} onOpenChange={toggle}>
      <PopoverTrigger asChild>
        <Button variant="outline" className="h-8 min-w-0 justify-start rounded-lg px-3 text-[13px] font-normal">
          <CalendarRange className="text-zinc-400" />
          <span className="truncate">{isSet ? `${formatDate(from)} – ${formatDate(to)}` : "Date range"}</span>
        </Button>
      </PopoverTrigger>
      <PopoverContent align="start" collisionPadding={16} className="w-72 space-y-3 p-4">
        <div className="space-y-1">
          <span className={labelClassName}>From</span>
          <DatePicker value={draft.from} onChange={(value) => setDraft((current) => ({ ...current, from: value }))} />
        </div>
        <div className="space-y-1">
          <span className={labelClassName}>To</span>
          <DatePicker value={draft.to} min={draft.from || undefined} onChange={(value) => setDraft((current) => ({ ...current, to: value }))} />
        </div>
        <div className="flex justify-end gap-2">
          {isSet && (
            <Button variant="ghost" size="lg" onClick={() => finish(onClear)}>
              Whole year
            </Button>
          )}
          <Button size="lg" disabled={!draft.from || !draft.to || draft.from > draft.to} onClick={() => finish(() => onApply(draft.from, draft.to))}>
            Show dates
          </Button>
        </div>
      </PopoverContent>
    </Popover>
  );
}
