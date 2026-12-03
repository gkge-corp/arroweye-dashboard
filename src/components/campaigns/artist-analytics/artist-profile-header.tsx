"use client";

import type { ReactNode } from "react";
import { ArtistCoverHeader } from "@/components/artist-cover-header";
import { BlurredCover } from "@/components/blurred-cover";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Skeleton } from "@/components/ui/skeleton";
import { useFullBleed } from "@/hooks/use-full-bleed";
import { useStickyHeader } from "@/hooks/use-sticky-header";
import type { ArtistProfile } from "./hooks/use-artist-profile";

interface ArtistProfileHeaderProps {
  campaignId: string;
  campaignTitle?: string;
  fallbackName?: string;
  artist?: ArtistProfile["artist"];
  loading?: boolean;
  action?: ReactNode;
  children?: ReactNode;
}

export function ArtistProfileHeader({
  campaignId,
  campaignTitle,
  fallbackName,
  artist,
  loading = false,
  action,
  children,
}: ArtistProfileHeaderProps) {
  const name = artist?.name || fallbackName || "Artist";
  const genres = artist?.genres.slice(0, 4).join(" · ");
  const { sentinelRef, isSticky } = useStickyHeader();
  // The cover runs up to the very top, under the pinned header.
  const hero = useFullBleed<HTMLDivElement>({ toTop: true });

  return (
    <>
      <ArtistCoverHeader
        backHref={`/campaigns/${campaignId}`}
        backLabel={
          campaignTitle ? `Back to ${campaignTitle}` : "Back to campaign"
        }
        name={name}
        avatar={artist?.avatar}
        subtitle={genres}
        loading={loading}
        isSticky={isSticky}
      />
      <div ref={hero.ref} style={hero.style}>
        <BlurredCover
          imageUrl={artist?.avatar}
          className="h-[70svh] min-h-[420px]"
          fadeBottom
        >
          <div
            style={hero.contentStyle}
            className="relative flex flex-1 flex-col pb-32 pt-20"
          >
            <div className="mt-auto flex items-end justify-between gap-6">
              <div className="min-w-0 space-y-2">
                {loading ? (
                  <Skeleton className="mb-2 size-24 rounded-full bg-white/10 md:size-32" />
                ) : (
                  <Avatar className="mb-2 size-24 ring-2 ring-white/20 md:size-32">
                    {artist?.avatar && (
                      <AvatarImage
                        src={artist.avatar}
                        alt={name}
                        className="object-cover"
                      />
                    )}
                    <AvatarFallback className="text-3xl">
                      {name.charAt(0).toUpperCase()}
                    </AvatarFallback>
                  </Avatar>
                )}
                <p className="text-xs font-medium uppercase tracking-wider text-white/70">
                  Artist analytics
                </p>
                {loading ? (
                  <Skeleton className="h-12 w-72 max-w-full bg-white/10" />
                ) : (
                  <h1 className="truncate text-4xl font-bold uppercase tracking-tight text-white md:text-6xl">
                    {name}
                  </h1>
                )}
                {genres && (
                  <p className="truncate text-sm text-white/80">{genres}</p>
                )}
                {children && (
                  <div className="pt-3 font-SansFlex">{children}</div>
                )}
              </div>
              {action}
            </div>
          </div>
        </BlurredCover>
      </div>

      <div ref={sentinelRef} className="h-px" aria-hidden="true" />
    </>
  );
}
