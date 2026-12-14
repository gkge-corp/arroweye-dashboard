"use client";

import { Copy, ExternalLink, MoreHorizontal, Pause, Pencil, Play, Trash2, Workflow } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";
import type { FlowSummary } from "@/types/automations";
import { StepIcon } from "./step-icons";

const STATUS = {
  draft: { label: "Draft", tone: "bg-zinc-100 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300", dot: "bg-zinc-400" },
  published: { label: "Live", tone: "bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300", dot: "bg-emerald-500" },
  paused: { label: "Paused", tone: "bg-amber-50 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300", dot: "bg-amber-500" },
};

const editedOn = (iso: string) =>
  new Date(iso).toLocaleDateString(undefined, { day: "numeric", month: "short" });

interface AutomationCardProps {
  flow: FlowSummary;
  onTogglePause: () => void;
  onDuplicate: () => void;
  onDelete: () => void;
}

function ProjectSheet({ flow }: { flow: FlowSummary }) {
  if (flow.invitation) {
    return (
      <Link
        href={`/chaser/invitations/${flow.invitation.id}`}
        className="relative z-10 min-w-0 truncate hover:text-zinc-900 dark:hover:text-zinc-100"
      >
        {flow.project.title} · {flow.invitation.title}
      </Link>
    );
  }
  if (!flow.sheet_url) {
    return (
      <span className="truncate">
        {flow.project.title} · <span className="text-amber-700 dark:text-amber-300">sheet disconnected</span>
      </span>
    );
  }
  return (
    <a
      href={flow.sheet_url}
      target="_blank"
      rel="noopener noreferrer"
      className="relative z-10 inline-flex min-w-0 items-center gap-1 hover:text-zinc-900 dark:hover:text-zinc-100"
    >
      <span className="truncate">{flow.project.title}</span>
      <ExternalLink className="size-3 shrink-0" />
    </a>
  );
}

export function AutomationCard({ flow, onTogglePause, onDuplicate, onDelete }: AutomationCardProps) {
  const status = STATUS[flow.status];
  const href = `/chaser/automations/${flow.id}`;

  return (
    <li className="group relative flex flex-col gap-4 rounded-xl border border-zinc-200 bg-white p-4 transition-[border-color,box-shadow] hover:border-zinc-300 hover:shadow-sm dark:border-zinc-800 dark:bg-zinc-900 dark:hover:border-zinc-700">
      <div className="flex items-start gap-3">
        {flow.trigger_type ? (
          <StepIcon type={flow.trigger_type} group="trigger" className="size-9" />
        ) : (
          <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-zinc-100 text-zinc-500 dark:bg-zinc-800">
            <Workflow className="size-4" />
          </span>
        )}
        <div className="min-w-0 flex-1">
          <Link href={href} className="block truncate text-[15px] font-medium after:absolute after:inset-0 after:content-['']">
            {flow.name}
          </Link>
          <p className="truncate text-[13px] text-zinc-500">{flow.trigger ? `When ${flow.trigger.toLowerCase()}` : "No trigger yet"}</p>
          <p className="mt-1 flex text-[12px] text-zinc-500">
            <ProjectSheet flow={flow} />
          </p>
        </div>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon-sm" aria-label={`Options for ${flow.name}`} className="relative z-10 -mr-1 -mt-1">
              <MoreHorizontal />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-48">
            <DropdownMenuItem asChild>
              <Link href={href}>
                <Pencil /> Edit
              </Link>
            </DropdownMenuItem>
            {flow.published_version && (
              <DropdownMenuItem onSelect={onTogglePause}>
                {flow.status === "paused" ? <Play /> : <Pause />}
                {flow.status === "paused" ? "Resume" : "Pause"}
              </DropdownMenuItem>
            )}
            <DropdownMenuItem onSelect={onDuplicate}>
              <Copy /> Duplicate to project…
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem variant="destructive" onSelect={onDelete}>
              <Trash2 /> Delete
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      <div className="mt-auto flex items-center justify-between gap-2 text-[12px] text-zinc-500">
        <span className={cn("inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 font-medium", status.tone)}>
          <span className={cn("size-1.5 rounded-full", status.dot)} />
          {status.label}
          {flow.status !== "draft" && flow.has_unpublished_changes && <span className="font-normal opacity-80">· edits not live</span>}
        </span>
        <span className="tabular-nums">
          {flow.step_count} step{flow.step_count === 1 ? "" : "s"} · Edited {editedOn(flow.updated_at)}
        </span>
      </div>
    </li>
  );
}
