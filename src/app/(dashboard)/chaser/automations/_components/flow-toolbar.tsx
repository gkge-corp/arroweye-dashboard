"use client";

import { useReactFlow, useViewport } from "@xyflow/react";
import { ChevronLeft, ExternalLink, FlaskConical, History, Maximize, Minus, Pause, Play, Plus, Redo2, Rocket, Undo2 } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import type { ActivityPanel } from "@/hooks/chaser/use-flow-activity";
import type { FlowEditorState, SaveState } from "@/hooks/chaser/use-flow-editor";
import { OptionSelect } from "../../_components/option-select";
import { PauseAutomationDialog } from "./automation-dialogs";

const SAVE_LABELS: Record<SaveState, string> = {
  saved: "Saved",
  unsaved: "Unsaved changes",
  saving: "Saving…",
  error: "Couldn't save",
};

function StatusBadge({ editor }: { editor: FlowEditorState }) {
  const flow = editor.flow;
  if (!flow) return null;
  const label =
    flow.status === "draft"
      ? "Draft"
      : flow.status === "paused"
        ? `Paused · v${flow.published_version}`
        : `Live · v${flow.published_version}`;
  const tone =
    flow.status === "published"
      ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300"
      : "bg-zinc-100 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300";
  return <span className={`rounded-md px-2 py-0.5 text-[11px] font-medium ${tone}`}>{label}</span>;
}

function ProjectSheet({ editor }: { editor: FlowEditorState }) {
  const flow = editor.flow;
  if (!flow) return null;
  // An event automation stays with its invitation, so there's no project to switch to.
  if (flow.invitation) {
    return (
      <p className="flex min-w-0 items-center gap-1 text-[12px] text-zinc-500">
        Runs for
        <Link href={`/chaser/invitations/${flow.invitation.id}`} className="max-w-48 truncate text-[13px] text-zinc-900 hover:underline dark:text-zinc-100">
          {flow.invitation.title}
        </Link>
      </p>
    );
  }
  return (
    <div className="flex items-center gap-1 text-[12px] text-zinc-500">
      <span>Runs on</span>
      <OptionSelect
        value={String(flow.project.id)}
        onChange={(value) => editor.moveProject(Number(value))}
        options={editor.projects.map((project) => ({ value: String(project.id), label: project.title }))}
        disabled={editor.isMovingProject}
        aria-label="Project sheet this automation runs against"
        className="h-8 w-auto max-w-48 border-transparent bg-zinc-100 text-[13px] dark:border-transparent dark:bg-zinc-900"
      />
      {flow.sheet_url ? (
        <Button asChild variant="ghost" size="icon-sm" aria-label="Open the project sheet">
          <a href={flow.sheet_url} target="_blank" rel="noopener noreferrer">
            <ExternalLink />
          </a>
        </Button>
      ) : (
        <span className="text-amber-700 dark:text-amber-300">Sheet disconnected</span>
      )}
    </div>
  );
}

export function FlowToolbar({ editor, onOpenActivity }: { editor: FlowEditorState; onOpenActivity: (panel: ActivityPanel) => void }) {
  const { zoomIn, zoomOut, fitView } = useReactFlow();
  const { zoom } = useViewport();
  const flow = editor.flow;
  const canPublish = editor.problems.length === 0 && editor.hasUnpublishedChanges && !editor.isPublishing;

  return (
    <header className="flex flex-wrap items-center gap-3 bg-white px-3 py-2 dark:bg-zinc-950">
      <Button asChild variant="ghost" size="icon-lg" aria-label="Back to automations">
        <Link href="/chaser/automations">
          <ChevronLeft />
        </Link>
      </Button>
      <input
        value={editor.name}
        onChange={(e) => editor.setName(e.target.value)}
        aria-label="Automation name"
        className="min-w-0 max-w-64 rounded-md bg-transparent px-1 text-[15px] font-medium outline-none focus:bg-zinc-100 dark:focus:bg-zinc-800"
      />
      <StatusBadge editor={editor} />
      <ProjectSheet editor={editor} />
      <button
        type="button"
        disabled={editor.saveState !== "error"}
        onClick={editor.retrySave}
        className="text-[12px] text-zinc-500 enabled:text-red-600 enabled:underline"
      >
        {SAVE_LABELS[editor.saveState]}
        {editor.saveState === "error" && " · retry"}
      </button>

      <div className="mx-auto flex items-center gap-1 rounded-lg bg-zinc-100 px-1 dark:bg-zinc-900">
        <Button variant="ghost" size="icon" aria-label="Undo" title="Undo (⌘Z)" disabled={!editor.canUndo} onClick={editor.undo}>
          <Undo2 />
        </Button>
        <Button variant="ghost" size="icon" aria-label="Redo" title="Redo (⌘⇧Z or ⌘Y)" disabled={!editor.canRedo} onClick={editor.redo}>
          <Redo2 />
        </Button>
        <span aria-hidden className="mx-0.5 h-4 w-px bg-zinc-300 dark:bg-zinc-700" />
        <Button variant="ghost" size="icon" aria-label="Zoom out" onClick={() => zoomOut()}>
          <Minus />
        </Button>
        <span className="w-10 text-center text-[12px] tabular-nums text-zinc-600">{Math.round(zoom * 100)}%</span>
        <Button variant="ghost" size="icon" aria-label="Zoom in" onClick={() => zoomIn()}>
          <Plus />
        </Button>
        <Button variant="ghost" size="icon" aria-label="Fit to screen" onClick={() => fitView({ padding: 0.2 })}>
          <Maximize />
        </Button>
      </div>

      <div className="flex items-center gap-2">
        <Button variant="ghost" size="lg" onClick={() => onOpenActivity("runs")}>
          <History /> Runs
        </Button>
        <Button variant="outline" size="lg" disabled={editor.problems.length > 0} onClick={() => onOpenActivity("test")}>
          <FlaskConical /> Test
        </Button>
        {flow?.published_version && (
          <Button variant="outline" size="lg" disabled={editor.isTogglingPause} onClick={editor.togglePause}>
            {flow.status === "paused" ? <Play /> : <Pause />}
            {flow.status === "paused" ? "Resume" : "Pause"}
          </Button>
        )}
        <Button size="lg" disabled={!canPublish} onClick={editor.publish}>
          <Rocket />
          {editor.isPublishing ? "Publishing…" : editor.hasUnpublishedChanges ? "Publish" : "Published"}
        </Button>
      </div>
      <PauseAutomationDialog
        name={flow?.name ?? ""}
        isOpen={editor.isConfirmingPause}
        isPausing={editor.isTogglingPause}
        onConfirm={editor.confirmPause}
        onCancel={editor.cancelPause}
      />
    </header>
  );
}
