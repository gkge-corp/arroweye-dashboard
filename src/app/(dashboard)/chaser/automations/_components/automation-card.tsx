"use client";

import { Copy, ExternalLink, MoreHorizontal, Pause, Pencil, PencilLine, Play, Trash2, Workflow, type LucideIcon } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";
import type { FlowSummary } from "@/types/automations";
import { panelCardClassName, panelClassName, panelIconClassName } from "../../_components/field-classes";
import { StepFlow } from "./step-flow";
import { ICONS } from "./step-icons";

const STATUS: Record<FlowSummary["status"], { label: string; icon: LucideIcon; tone: string }> = {
  draft: { label: "Draft", icon: PencilLine, tone: "bg-zinc-100 text-zinc-500 dark:bg-zinc-800 dark:text-zinc-400" },
  published: { label: "Live", icon: Play, tone: "bg-brand-50 text-brand-600 dark:bg-brand-500/15 dark:text-brand-300" },
  paused: { label: "Paused", icon: Pause, tone: "bg-amber-50 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300" },
};

function StatusIcon({ status }: { status: FlowSummary["status"] }) {
  const { label, icon: Icon, tone } = STATUS[status];
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <span role="img" aria-label={label} className={cn("relative z-10 flex size-6 shrink-0 items-center justify-center rounded-full", tone)}>
          <Icon className="size-3" fill={status === "draft" ? "none" : "currentColor"} />
        </span>
      </TooltipTrigger>
      <TooltipContent>{label}</TooltipContent>
    </Tooltip>
  );
}

const editedOn = (iso: string) =>
  new Date(iso).toLocaleDateString(undefined, { day: "numeric", month: "short" });

const editedLabel = (flow: FlowSummary) =>
  `Edited ${editedOn(flow.updated_at)}${flow.status !== "draft" && flow.has_unpublished_changes ? ", not published yet" : ""}`;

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
  const TriggerIcon = ICONS[flow.trigger_type ?? ""] ?? Workflow;
  const href = `/chaser/automations/${flow.id}`;

  return (
    <li
      className={cn(
        panelCardClassName,
        "relative border-zinc-200 transition-[border-color,box-shadow] hover:border-zinc-300 hover:shadow-sm dark:border-zinc-700 dark:hover:border-zinc-600",
      )}
    >
      <div className={panelClassName}>
        <div className="flex items-center gap-3">
          <span className={panelIconClassName}>
            <TriggerIcon className="size-5" />
          </span>
          <div className="min-w-0 flex-1">
            <Link
              href={href}
              className="block truncate text-[15px] font-medium leading-tight text-zinc-950 after:absolute after:inset-0 after:content-[''] dark:text-zinc-50"
            >
              {flow.name}
            </Link>
            <p className="mt-0.5 flex text-[12px] text-zinc-500">
              <ProjectSheet flow={flow} />
            </p>
          </div>
          <StatusIcon status={flow.status} />
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon-sm" aria-label={`Options for ${flow.name}`} className="relative z-10 -ml-2 -mr-1">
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
                  {flow.status === "paused" ? "Resume" : "Pause…"}
                </DropdownMenuItem>
              )}
              <DropdownMenuItem onSelect={onDuplicate}>
                <Copy /> {flow.invitation ? "Duplicate…" : "Duplicate to project…"}
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem variant="destructive" onSelect={onDelete}>
                <Trash2 /> Delete
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
        <div className="text-[13px] leading-normal text-zinc-600 dark:text-zinc-400">
          <p>{flow.trigger ? `When ${flow.trigger.toLowerCase()}` : "No trigger yet"}</p>
          <p className="text-[12px] text-zinc-500">{editedLabel(flow)}</p>
        </div>
      </div>

      <div className="flex items-center justify-between gap-2 px-4 py-2.5">
        <StepFlow types={flow.step_types} />
        <span className="shrink-0 text-[12px] tabular-nums text-zinc-500">
          {flow.step_types.length} step{flow.step_types.length === 1 ? "" : "s"}
        </span>
      </div>
    </li>
  );
}
