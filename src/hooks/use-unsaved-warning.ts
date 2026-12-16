"use client";

import { useEffect } from "react";

const MESSAGE = "You have unsaved changes. Leave without saving them?";

/** The browser asks before the tab is closed or reloaded while `isUnsaved`. */
export function useUnloadWarning(isUnsaved: boolean) {
  useEffect(() => {
    if (!isUnsaved) return;
    const warn = (event: BeforeUnloadEvent) => event.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [isUnsaved]);
}

/** Also asks before a link to another page of the app is followed. The back button isn't covered. */
export function useUnsavedWarning(isUnsaved: boolean) {
  useUnloadWarning(isUnsaved);

  useEffect(() => {
    if (!isUnsaved) return;
    const askFirst = (event: MouseEvent) => {
      const link = (event.target as Element).closest("a");
      const staysHere = !link || link.target === "_blank" || event.metaKey || event.ctrlKey || event.shiftKey;
      if (staysHere || link.origin !== window.location.origin || link.pathname === window.location.pathname || window.confirm(MESSAGE)) return;
      event.preventDefault();
      event.stopPropagation();
    };
    // Capture phase, so this runs before the router's own link handling.
    document.addEventListener("click", askFirst, true);
    return () => document.removeEventListener("click", askFirst, true);
  }, [isUnsaved]);
}
