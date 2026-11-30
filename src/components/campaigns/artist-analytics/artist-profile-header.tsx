"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";

import { BlurredCover } from "@/components/blurred-cover";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Skeleton } from "@/components/ui/skeleton";
import { useFullBleed } from "@/hooks/use-full-bleed";
import { useStickyHeader } from "@/hooks/use-sticky-header";
import { cn } from "@/lib/utils";
import type { ArtistProfile } from "./hooks/use-artist-profile";

interface ArtistProfileHeaderProps {
  campaignId: string;
  campaignTitle?: string;
  fallbackName?: string;
  artist?: ArtistProfile["artist"];
  loading?: boolean;
  children?: ReactNode;
}

export function ArtistProfileHeader({
  campaignId,
  campaignTitle,
  fallbackName,
  artist,
  loading = false,
  children,
}: ArtistProfileHeaderProps) {
  const name = artist?.name || fallbackName || "Artist";
  const genres = artist?.genres.slice(0, 4).join(" · ");
  const { sentinelRef, isSticky } = useStickyHeader();
  const fullBleed = useFullBleed<HTMLDivElement>();

  return (
    <>
      {/* Starts below the top nav's notification bell, which hangs past the nav. */}
      <div ref={fullBleed.ref} style={fullBleed.style} className="mt-6">
        <BlurredCover
          imageUrl={artist?.avatar}
          className="h-[70svh] min-h-[420px]"
        >
          {/* Fades the photo in and out of the page background instead of hard edges.
              The text sits above the bottom fade so it stays on the photo. */}
          <div className="pointer-events-none absolute inset-x-0 top-0 h-40 bg-gradient-to-b from-background to-transparent" />
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-background to-transparent" />
          <div
            style={fullBleed.contentStyle}
            className="relative flex flex-1 flex-col pb-32 pt-8"
          >
            <Link
              href={`/campaigns/${campaignId}`}
              className="inline-flex items-center gap-2 self-start text-xs font-medium uppercase tracking-wider text-muted-foreground hover:text-foreground"
            >
              <ArrowLeft className="size-4" />
              {campaignTitle ? `Back to ${campaignTitle}` : "Back to campaign"}
            </Link>

            <div className="mt-auto min-w-0 space-y-2">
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
              {children && <div className="pt-3 font-SansFlex">{children}</div>}
            </div>
          </div>
        </BlurredCover>
      </div>

      {/* The compact bar fades in only once the cover has scrolled off. It sits in a
          zero-height sticky layer, so showing it never shifts the page. */}
      <div ref={sentinelRef} className="h-px" aria-hidden="true" />
      <div className="sticky top-0 z-40 h-0 font-SansFlex">
        <div
          aria-hidden={!isSticky}
          style={fullBleed.style}
          className={cn(
            "border-b border-zinc-200 bg-background transition-opacity duration-200 dark:border-zinc-800",
            isSticky ? "opacity-100" : "pointer-events-none opacity-0",
          )}
        >
          <div
            style={fullBleed.contentStyle}
            className="flex h-16 items-center gap-3"
          >
            {loading ? (
              <Skeleton className="size-10 rounded-full" />
            ) : (
              <Avatar className="size-10">
                {artist?.avatar && (
                  <AvatarImage src={artist.avatar} alt={name} />
                )}
                <AvatarFallback className="text-sm">
                  {name.charAt(0).toUpperCase()}
                </AvatarFallback>
              </Avatar>
            )}
            <div className="min-w-0">
              <p className="truncate text-xl font-semibold text-foreground">
                {name}
              </p>
              {genres && (
                <p className="truncate text-xs text-muted-foreground">
                  {genres}
                </p>
              )}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
