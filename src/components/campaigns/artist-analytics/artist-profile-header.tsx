"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";

import NotificationsMenu from "@/app/(dashboard)/notifications-menu";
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
  // The cover runs up under the top nav to the very top; the sticky bar only spans the width.
  const hero = useFullBleed<HTMLDivElement>({ toTop: true });
  const fullBleed = useFullBleed<HTMLDivElement>();

  return (
    <>
      <div ref={hero.ref} style={hero.style}>
        <BlurredCover
          imageUrl={artist?.avatar}
          className="h-[70svh] min-h-[420px]"
        >
          {/* Fades the photo into the page below; the text sits above the fade so it stays on the photo. */}
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-background to-transparent" />
          <div
            style={hero.contentStyle}
            className="relative flex flex-1 flex-col pb-32 pt-20"
          >
            <Link
              href={`/campaigns/${campaignId}`}
              className="inline-flex items-center gap-2 self-start text-xs font-medium uppercase tracking-wider text-white/75 hover:text-white"
            >
              <ArrowLeft className="size-4" />
              {campaignTitle ? `Back to ${campaignTitle}` : "Back to campaign"}
            </Link>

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

      {/* The compact bar fades in only once the cover has scrolled off. It sits in a
          zero-height sticky layer, so showing it never shifts the page. */}
      <div ref={sentinelRef} className="h-px" aria-hidden="true" />
      <div className="sticky top-0 z-40 h-0 font-SansFlex">
        <div
          ref={fullBleed.ref}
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
            <div className="min-w-0 flex-1">
              <p className="truncate text-xl font-semibold text-foreground">
                {name}
              </p>
              {genres && (
                <p className="truncate text-xs text-muted-foreground">
                  {genres}
                </p>
              )}
            </div>
            {isSticky && (
              <NotificationsMenu triggerClassName="relative size-9 shrink-0 rounded-full text-foreground active:scale-[0.97] [&_svg]:size-[18px]!" />
            )}
          </div>
        </div>
      </div>
    </>
  );
}
