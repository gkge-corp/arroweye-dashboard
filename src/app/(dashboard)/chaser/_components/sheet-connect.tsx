"use client";

import { ExternalLink, RotateCw, X } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { ProjectSheet } from "@/types/chaser";
import { inputClassName } from "./field-classes";

interface ProjectChipProps {
  title: string;
  sheet: ProjectSheet | undefined;
  failed: boolean;
  isChecking: boolean;
  onRetry: () => void;
  onRemove: () => void;
}

function sheetState({ sheet, failed, isChecking }: Pick<ProjectChipProps, "sheet" | "failed" | "isChecking">) {
  if (isChecking && !sheet) return { dot: "animate-pulse bg-zinc-300", label: "Checking sheet" };
  if (failed) return { dot: "bg-red-500", label: "Couldn't check sheet" };
  if (!sheet) return { dot: "animate-pulse bg-zinc-300", label: "Checking sheet" };
  if (sheet.connected) return { dot: "bg-emerald-500", label: "Sheet connected" };
  return { dot: "bg-amber-500", label: "Needs a sheet" };
}

export function ProjectChip({ title, sheet, failed, isChecking, onRetry, onRemove }: ProjectChipProps) {
  const state = sheetState({ sheet, failed, isChecking });
  const canRetry = failed && !isChecking;

  return (
    <span className="inline-flex items-center gap-2 rounded-full border border-zinc-200 bg-white py-1 pl-2.5 pr-1 text-[13px] dark:border-zinc-700 dark:bg-zinc-800">
      <span className={cn("size-2 rounded-full", state.dot)} title={state.label} />
      <span className="font-medium">{title}</span>
      {sheet?.connected ? (
        <a
          href={sheet.url}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 text-[12px] text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100"
        >
          Sheet <ExternalLink className="size-3" />
        </a>
      ) : (
        <span className={cn("text-[12px]", canRetry ? "text-red-600 dark:text-red-400" : "text-zinc-500")}>{state.label}</span>
      )}
      {canRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="inline-flex items-center gap-1 rounded-full px-1.5 py-0.5 text-[12px] font-medium text-zinc-700 hover:bg-zinc-100 dark:text-zinc-200 dark:hover:bg-zinc-700"
        >
          <RotateCw className="size-3" /> Retry
        </button>
      )}
      <button
        type="button"
        onClick={onRemove}
        aria-label={`Remove ${title}`}
        className="rounded-full p-1 text-zinc-400 hover:bg-zinc-100 hover:text-zinc-700 dark:hover:bg-zinc-700"
      >
        <X className="size-3" />
      </button>
    </span>
  );
}

interface SheetConnectProps {
  title: string;
  shareWith: string;
  isConnecting: boolean;
  onConnect: (url: string) => void;
}

export function SheetConnect({ title, shareWith, isConnecting, onConnect }: SheetConnectProps) {
  const [url, setUrl] = useState("");

  return (
    <div className="space-y-2 rounded-lg border border-amber-200 bg-amber-50 p-3 dark:border-amber-900 dark:bg-amber-950/40">
      <p className="text-[13px] text-zinc-700 dark:text-zinc-200">
        <span className="font-medium">{title}</span> needs a project sheet. Create a blank Google Sheet, share it
        with <span className="font-medium">{shareWith}</span> as an editor, then paste its link.
      </p>
      <div className="flex gap-2">
        <input
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          placeholder="https://docs.google.com/spreadsheets/d/…"
          className={inputClassName}
        />
        <Button size="lg" className="h-10" disabled={!url.trim() || isConnecting} onClick={() => onConnect(url.trim())}>
          Connect
        </Button>
      </div>
    </div>
  );
}
