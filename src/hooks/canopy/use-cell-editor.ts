"use client";

import { useRef, useState } from "react";

interface CellEditorOptions<T> {
  /** The value as text to edit. */
  text: string;
  /** Turns what was typed into a value, or says what's wrong with it. */
  parse: (text: string) => { value: T } | { error: string };
  onSave: (value: T) => void;
}

/** One table cell: click to edit, Enter or leaving it saves, Escape puts it back. */
export function useCellEditor<T>({ text, parse, onSave }: CellEditorOptions<T>) {
  const [draft, setDraft] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  // Removing the focused input also blurs it, which mustn't save what Escape just threw away.
  const isOpen = useRef(false);

  const close = () => {
    isOpen.current = false;
    setDraft(null);
    setError(null);
  };
  /** Closes from the keyboard, leaving focus on the cell. */
  const closeAndFocus = () => {
    close();
    requestAnimationFrame(() => triggerRef.current?.focus());
  };

  /** Saves the draft. False if it can't be used, and the cell stays open. */
  const save = () => {
    if (draft === null || draft.trim() === text.trim()) return true;
    const parsed = parse(draft);
    if ("error" in parsed) {
      setError(parsed.error);
      return false;
    }
    onSave(parsed.value);
    return true;
  };

  return {
    isEditing: draft !== null,
    error,
    triggerRef,
    start: () => {
      isOpen.current = true;
      setDraft(text);
    },
    inputProps: {
      autoFocus: true,
      value: draft ?? "",
      "aria-invalid": error !== null,
      onChange: (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        setDraft(event.target.value);
        setError(null);
      },
      onBlur: () => {
        if (isOpen.current && save()) close();
      },
      onKeyDown: (event: React.KeyboardEvent) => {
        if (event.key === "Escape") closeAndFocus();
        // Shift+Enter still starts a new line in a long text cell.
        if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) {
          event.preventDefault();
          if (save()) closeAndFocus();
        }
      },
    },
  };
}
