"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { StepEdge, StepNode } from "@/lib/automations/flow-graph";

// Undo and redo for the flow canvas. Each edit records the canvas as it was just before the edit.
// Shortcuts: ⌘Z / Ctrl+Z undo; ⌘⇧Z, ⌘Y or Ctrl+Y redo. Typing in a field keeps the field's own undo.

export type Canvas = { nodes: StepNode[]; edges: StepEdge[] };

const LIMIT = 50;

const isTyping = (target: EventTarget | null) =>
  target instanceof HTMLElement && (target.isContentEditable || ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName));

export function useFlowHistory(canvas: Canvas, restore: (canvas: Canvas) => void) {
  const latest = useRef(canvas);
  const past = useRef<Canvas[]>([]);
  const future = useRef<Canvas[]>([]);
  const [counts, setCounts] = useState({ past: 0, future: 0 });

  useEffect(() => {
    latest.current = canvas;
  });

  const showCounts = useCallback(() => setCounts({ past: past.current.length, future: future.current.length }), []);

  const record = useCallback(() => {
    past.current = [...past.current, latest.current].slice(-LIMIT);
    future.current = [];
    showCounts();
  }, [showCounts]);

  const undo = useCallback(() => {
    const previous = past.current.pop();
    if (!previous) return;
    future.current.push(latest.current);
    restore(previous);
    showCounts();
  }, [restore, showCounts]);

  const redo = useCallback(() => {
    const next = future.current.pop();
    if (!next) return;
    past.current.push(latest.current);
    restore(next);
    showCounts();
  }, [restore, showCounts]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (!(event.metaKey || event.ctrlKey) || isTyping(event.target)) return;
      const key = event.key.toLowerCase();
      const isRedo = key === "y" || (key === "z" && event.shiftKey);
      if (key !== "z" && !isRedo) return;
      event.preventDefault();
      if (isRedo) redo();
      else undo();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [undo, redo]);

  return { record, undo, redo, canUndo: counts.past > 0, canRedo: counts.future > 0 };
}
