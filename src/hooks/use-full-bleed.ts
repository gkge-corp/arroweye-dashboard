"use client";

import { useLayoutEffect, useRef, useState, type CSSProperties } from "react";

const MIN_INSET = 20;

/**
 * Stretches an element past the dashboard's max-width column to the full
 * width of the scroll area beside the sidebar. The sidebar can collapse, so
 * the width is measured rather than hard-coded.
 *
 * `style` goes on the stretched element; `contentStyle` on its inner content,
 * padding it back in line with the page column.
 */
export function useFullBleed<T extends HTMLElement>({
  toTop = false,
}: { toTop?: boolean } = {}) {
  const ref = useRef<T>(null);
  const [style, setStyle] = useState<CSSProperties>();
  const [contentStyle, setContentStyle] = useState<CSSProperties>();

  // Measured before paint, so the cover never shows at the column width first.
  useLayoutEffect(() => {
    const element = ref.current;
    const parent = element?.parentElement;
    const container = element?.closest<HTMLElement>(
      "#dashboard-scroll-container",
    );
    if (!parent || !container) return;

    const update = () => {
      const containerBox = container.getBoundingClientRect();
      const parentBox = parent.getBoundingClientRect();
      const left = parentBox.left - containerBox.left;
      const right = containerBox.right - parentBox.right;
      // `toTop` also pulls the element up over the top nav to the scroll area's top edge.
      // Measured from the element itself, minus the margin already applied: a
      // negative top margin collapses through the parent, so the parent's top moves too.
      const appliedMargin = parseFloat(getComputedStyle(element).marginTop) || 0;
      const top =
        element.getBoundingClientRect().top -
        appliedMargin -
        containerBox.top +
        container.scrollTop;
      setStyle({
        width: containerBox.width,
        marginLeft: -left,
        ...(toTop ? { marginTop: -top } : {}),
      });
      // Below the max width the page column touches the edge; keep text off it.
      setContentStyle({
        paddingLeft: Math.max(left, MIN_INSET),
        paddingRight: Math.max(right, MIN_INSET),
      });
    };

    update();
    const observer = new ResizeObserver(update);
    observer.observe(container);
    return () => observer.disconnect();
  }, [toTop]);

  return { ref, style, contentStyle };
}
