"use client";

import { useState } from "react";

interface CellEditorOptions<T> {
  /** The value as text to edit. */
  text: string;
  /** Turns what was typed into a value, or says what's wrong with it. */
  parse: (text: string) => { value: T } | { error: string };
  onSave: (value: T) => void;
  onClose: () => void;
}

/** One table cell being edited. Nothing is saved until the change is confirmed. */
export function useCellEditor<T>({ text, parse, onSave, onClose }: CellEditorOptions<T>) {
  const [draft, setDraft] = useState(text);
  const [error, setError] = useState<string | null>(null);
  const isChanged = draft.trim() !== text.trim();
  const parsed = parse(draft);

  return {
    draft,
    error,
    isChanged,
    /** The new value, once there is a usable one to confirm. */
    next: isChanged && "value" in parsed ? parsed : null,
    change: (typed: string) => {
      setDraft(typed);
      setError(null);
    },
    confirm: () => {
      if (!isChanged) return;
      if ("error" in parsed) return setError(parsed.error);
      onSave(parsed.value);
      onClose();
    },
  };
}
