"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";

interface MissingHintProps {
  label: string;
  explanation: string;
  href: string;
  action: string;
}

/** A quiet question beside a field, opening why an option isn't listed and where to add it. */
export function MissingHint({ label, explanation, href, action }: MissingHintProps) {
  return (
    <Popover>
      <PopoverTrigger className="rounded text-[12px] text-zinc-500 underline decoration-zinc-300 underline-offset-4 outline-none hover:text-zinc-900 focus-visible:ring-2 focus-visible:ring-brand-500/25 dark:decoration-zinc-600 dark:hover:text-zinc-100">
        {label}
      </PopoverTrigger>
      <PopoverContent align="end" side="top" className="w-72 gap-3 p-3">
        <p className="text-[13px] leading-normal text-zinc-600 dark:text-zinc-300">{explanation}</p>
        <Button asChild size="lg" className="self-start px-3">
          <Link href={href}>{action}</Link>
        </Button>
      </PopoverContent>
    </Popover>
  );
}
