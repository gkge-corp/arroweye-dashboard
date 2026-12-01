"use client";

import { ArrowDown, Loader2 } from "lucide-react";

import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";

interface DownloadEpkButtonProps {
  onClick: () => void;
  loading: boolean;
}

export function DownloadEpkButton({ onClick, loading }: DownloadEpkButtonProps) {
  const label = loading ? "Preparing EPK…" : "Download EPK";

  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <button
          type="button"
          onClick={onClick}
          disabled={loading}
          aria-label={label}
          className="flex size-14 shrink-0 items-center justify-center rounded-full bg-white text-neutral-900 transition-colors hover:bg-black hover:text-white disabled:cursor-wait disabled:opacity-70"
        >
          {loading ? (
            <Loader2 className="size-4 animate-spin" />
          ) : (
            <ArrowDown className="size-4" />
          )}
        </button>
      </TooltipTrigger>
      <TooltipContent>{label}</TooltipContent>
    </Tooltip>
  );
}
