"use client";

import { useEffect, useRef } from "react";

/**
 * Writes `html` into the iframe's existing document instead of swapping `srcDoc`,
 * which reloads the frame and flashes blank on every change. Scroll is kept.
 */
export const useIframeDocument = (html: string) => {
  const iframeRef = useRef<HTMLIFrameElement>(null);

  useEffect(() => {
    const frameDocument = iframeRef.current?.contentDocument;
    if (!frameDocument) {
      console.error("The preview frame's document is not accessible.");
      return;
    }

    const scrollY = frameDocument.defaultView?.scrollY ?? 0;
    frameDocument.open();
    frameDocument.write(html);
    frameDocument.close();
    frameDocument.defaultView?.scrollTo(0, scrollY);
  }, [html]);

  return iframeRef;
};
