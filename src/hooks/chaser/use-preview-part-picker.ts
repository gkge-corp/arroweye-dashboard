"use client";

import { useEffect, type RefObject } from "react";

import { isPreviewPart, type PreviewPart } from "@/lib/mailer/design-parts";

const PICKER_STYLE = `
[data-part]{cursor:pointer}
[data-part-hover]{outline:1px dashed #3b82f6;outline-offset:-1px}
[data-part-selected]{outline:2px solid #3b82f6 !important;outline-offset:-2px}
`;

const partOf = (target: EventTarget | null) => {
  // Elements from the frame belong to its own realm, so `instanceof Element` would be false.
  const element = (target as Element | null)?.closest?.("[data-part]") ?? null;
  const part = element?.getAttribute("data-part");
  return isPreviewPart(part) && element ? { element, part } : null;
};

/**
 * Lets the preview's parts be clicked to pick them: outlines the hovered and selected part
 * and stops links from navigating. Listeners belong to this page, so the frame stays script-free.
 * Off while `onSelect` is undefined.
 */
export const usePreviewPartPicker = (
  iframeRef: RefObject<HTMLIFrameElement | null>,
  html: string,
  selected: PreviewPart | null,
  onSelect: ((part: PreviewPart) => void) | undefined,
) => {
  useEffect(() => {
    const frameDocument = iframeRef.current?.contentDocument;
    if (!frameDocument?.head || !onSelect) return;

    const style = frameDocument.createElement("style");
    style.textContent = PICKER_STYLE;
    frameDocument.head.appendChild(style);

    const selectedElements = selected
      ? Array.from(frameDocument.querySelectorAll(`[data-part="${selected}"]`))
      : [];
    selectedElements.forEach((element) => element.setAttribute("data-part-selected", ""));

    let hovered: Element | null = null;
    const handleMouseOver = (event: MouseEvent) => {
      const element = partOf(event.target)?.element ?? null;
      if (element === hovered) return;
      hovered?.removeAttribute("data-part-hover");
      element?.setAttribute("data-part-hover", "");
      hovered = element;
    };
    const handleClick = (event: MouseEvent) => {
      event.preventDefault();
      const picked = partOf(event.target);
      if (picked) onSelect(picked.part);
    };

    frameDocument.addEventListener("mouseover", handleMouseOver);
    frameDocument.addEventListener("click", handleClick);
    return () => {
      frameDocument.removeEventListener("mouseover", handleMouseOver);
      frameDocument.removeEventListener("click", handleClick);
      hovered?.removeAttribute("data-part-hover");
      selectedElements.forEach((element) => element.removeAttribute("data-part-selected"));
      style.remove();
    };
  }, [iframeRef, html, selected, onSelect]);
};
