"use client";

import type { CSSProperties, ReactNode } from "react";

import { useCursorSpotlight } from "@/hooks/use-cursor-spotlight";
import { cn } from "@/lib/utils";

// Spotify serves the same avatar at 640px under this prefix; the 320px default is too soft as a cover.
const largeImage = (url: string) =>
  url.replace("ab67616100005174", "ab6761610000e5eb");

// The blur covers the middle of the photo (edges stay sharp) minus a sharp circle at the cursor.
const blurMask = [
  "radial-gradient(circle 220px at var(--spot-x) var(--spot-y), transparent 50%, #000 100%)",
  "radial-gradient(circle, #000 60%, transparent 100%)",
].join(", ");

const blurStyle: CSSProperties = {
  maskImage: blurMask,
  WebkitMaskImage: blurMask,
  maskComposite: "intersect",
  WebkitMaskComposite: "source-in",
};

const coverStyle = {
  "--spot-x": "-9999px",
  "--spot-y": "-9999px",
} as CSSProperties;

// Eased stops (rather than a straight two-colour ramp) so the photo melts into the page with no visible edge.
const bottomFade = `linear-gradient(to top, ${[
  [100, 0],
  [94, 14],
  [82, 28],
  [64, 42],
  [44, 56],
  [26, 70],
  [11, 84],
  [0, 100],
]
  .map(
    ([strength, stop]) =>
      `color-mix(in oklab, var(--background) ${strength}%, transparent) ${stop}%`,
  )
  .join(", ")})`;

interface BlurredCoverProps {
  imageUrl?: string | null;
  className?: string;
  /** Darkening over the photo so text stays readable. */
  overlayClassName?: string;
  /** Fades the bottom of the photo into the page background. */
  fadeBottom?: boolean;
  children: ReactNode;
}

/** An artist photo blurred in the middle, sharpened in a circle that follows the cursor. */
export function BlurredCover({
  imageUrl,
  className,
  overlayClassName = "bg-gradient-to-t from-black/80 via-transparent to-black/40",
  fadeBottom = false,
  children,
}: BlurredCoverProps) {
  const spotlight = useCursorSpotlight();

  return (
    <section
      {...spotlight}
      style={coverStyle}
      className={cn(
        "relative flex flex-col overflow-hidden bg-[#122c18]",
        className,
      )}
    >
      {imageUrl && (
        // eslint-disable-next-line @next/next/no-img-element -- provider avatars come from many hosts
        <img
          src={largeImage(imageUrl)}
          alt=""
          aria-hidden
          className="absolute inset-0 h-full w-full object-cover object-[center_20%]"
        />
      )}
      <div
        className="absolute inset-0 backdrop-blur-[15px]"
        style={blurStyle}
      />
      <div className={cn("absolute inset-0", overlayClassName)} />
      {fadeBottom && (
        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-0 bottom-0 h-56"
          style={{ backgroundImage: bottomFade }}
        />
      )}
      <div className="relative flex flex-1 flex-col">{children}</div>
    </section>
  );
}
