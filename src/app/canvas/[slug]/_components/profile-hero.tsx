"use client";

import { ArrowDown, BadgeCheck } from "lucide-react";

import { BlurredCover } from "@/components/blurred-cover";

import { CanvasNav } from "../../_components/canvas-nav";

// The page's content section, which the scroll-down button jumps to.
export const DETAILS_ID = "artist-details";

interface ProfileHeroProps {
  name?: string;
  imageUrl?: string | null;
  verified?: boolean;
  genres?: string[];
  isLoading: boolean;
}

export function ProfileHero({
  name,
  imageUrl,
  verified,
  genres = [],
  isLoading,
}: ProfileHeroProps) {
  return (
    <BlurredCover
      imageUrl={imageUrl}
      className="h-svh"
      overlayClassName="bg-gradient-to-t from-neutral-900 via-transparent to-black/40"
    >
      <CanvasNav />

      <div className="relative mx-auto mt-auto flex w-full max-w-7xl items-end justify-between gap-6 px-4 pb-12 sm:px-6">
        <div className="min-w-0">
          {genres.length > 0 && (
            <p className="mb-3 text-xs font-medium uppercase tracking-widest text-[#73d79c]">
              {genres.slice(0, 3).join(" · ")}
            </p>
          )}
          <h1 className="flex items-start gap-2 text-5xl font-bold uppercase tracking-tight text-white sm:text-7xl">
            {isLoading ? (
              <span className="block h-14 w-72 animate-pulse rounded bg-white/10" />
            ) : (
              name
            )}
            {verified && (
              <BadgeCheck
                aria-label="Verified"
                className="mt-2 size-6 shrink-0 fill-[#17954c] text-white"
              />
            )}
          </h1>
        </div>

        <button
          type="button"
          onClick={() =>
            document
              .getElementById(DETAILS_ID)
              ?.scrollIntoView({ behavior: "smooth" })
          }
          aria-label="Scroll to artist details"
          className="flex size-14 shrink-0 items-center justify-center rounded-full bg-white text-neutral-900 transition-colors hover:bg-black hover:text-white"
        >
          <ArrowDown className="size-4" />
        </button>
      </div>
    </BlurredCover>
  );
}
