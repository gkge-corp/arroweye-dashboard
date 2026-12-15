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
 * Lets the preview's parts be clicked to pick them, outlining the hovered and selected part.
 * Picking is off while `onSelect` is undefined; links never navigate either way, since they'd
 * leave the preview for a real RSVP page. Listeners belong to this page, so the frame stays script-free.
 */
export const usePreviewPartPicker = (
  iframeRef: RefObject<HTMLIFrameElement | null>,
  html: string,
  selected: PreviewPart | null,
  onSelect: ((part: PreviewPart) => void) | undefined,
) => {
  useEffect(() => {
    const frameDocument = iframeRef.current?.contentDocument;
    if (!frameDocument?.head) return;

    const blockLinks = (event: MouseEvent) => event.preventDefault();
    frameDocument.addEventListener("click", blockLinks);
    if (!onSelect) return () => frameDocument.removeEventListener("click", blockLinks);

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
      const picked = partOf(event.target);
      if (picked) onSelect(picked.part);
    };

    frameDocument.addEventListener("mouseover", handleMouseOver);
    frameDocument.addEventListener("click", handleClick);
    return () => {
      frameDocument.removeEventListener("click", blockLinks);
      frameDocument.removeEventListener("mouseover", handleMouseOver);
      frameDocument.removeEventListener("click", handleClick);
      hovered?.removeAttribute("data-part-hover");
      selectedElements.forEach((element) => element.removeAttribute("data-part-selected"));
      style.remove();
    };
  }, [iframeRef, html, selected, onSelect]);
};
