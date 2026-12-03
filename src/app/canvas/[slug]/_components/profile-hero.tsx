"use client";

import type { ReactNode } from "react";
import { BadgeCheck } from "lucide-react";

import { ArtistCoverHeader } from "@/components/artist-cover-header";
import { BlurredCover } from "@/components/blurred-cover";
import { useFullBleed } from "@/hooks/use-full-bleed";
import { useStickyHeader } from "@/hooks/use-sticky-header";

interface ProfileHeroProps {
  name?: string;
  imageUrl?: string | null;
  verified?: boolean;
  genres?: string[];
  isLoading: boolean;
  action?: ReactNode;
}

export function ProfileHero({
  name,
  imageUrl,
  verified,
  genres = [],
  isLoading,
  action,
}: ProfileHeroProps) {
  // Runs edge to edge beside the sidebar and up under the pinned header, like the campaign artist cover.
  const hero = useFullBleed<HTMLDivElement>({ toTop: true });
  const { sentinelRef, isSticky } = useStickyHeader();

  return (
    <>
      <ArtistCoverHeader
        backHref="/canvas"
        backLabel="Back to all artists"
        name={name || "Artist"}
        avatar={imageUrl}
        subtitle={genres.slice(0, 3).join(" · ")}
        loading={isLoading}
        isSticky={isSticky}
      />
      <div ref={hero.ref} style={hero.style}>
        <BlurredCover
          imageUrl={imageUrl}
          className="h-svh"
          overlayClassName="bg-gradient-to-b from-black/40 via-transparent to-transparent"
          fadeBottom
        >
          <div
            style={hero.contentStyle}
            className="relative mt-auto flex w-full items-end justify-between gap-6 pb-32"
          >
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

            {action}
          </div>
        </BlurredCover>
      </div>
      <div ref={sentinelRef} className="h-px" aria-hidden="true" />
    </>
  );
}
