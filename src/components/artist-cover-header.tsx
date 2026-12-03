"use client";

import Link from "next/link";
import { ArrowLeft } from "lucide-react";

import NotificationsMenu from "@/app/(dashboard)/notifications-menu";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Skeleton } from "@/components/ui/skeleton";
import { useFullBleed } from "@/hooks/use-full-bleed";
import { cn } from "@/lib/utils";

interface ArtistCoverHeaderProps {
  backHref: string;
  backLabel: string;
  name: string;
  avatar?: string | null;
  subtitle?: string;
  loading?: boolean;
  /** True once the cover has scrolled off: the bar turns solid and shows the artist. */
  isSticky: boolean;
}

/**
 * Pinned bar for full-bleed artist covers. Over the cover it is transparent
 * with the back link and bell; past the cover it turns solid and adds the artist.
 * Render it above the cover: it sits in a zero-height sticky layer, so it never shifts the page.
 */
export function ArtistCoverHeader({
  backHref,
  backLabel,
  name,
  avatar,
  subtitle,
  loading = false,
  isSticky,
}: ArtistCoverHeaderProps) {
  const fullBleed = useFullBleed<HTMLDivElement>();

  return (
    <div className="sticky top-0 z-40 h-0 font-SansFlex">
      <div
        ref={fullBleed.ref}
        style={fullBleed.style}
        className={cn(
          "border-b transition-colors duration-200",
          isSticky
            ? "border-zinc-200 bg-background dark:border-zinc-800"
            : "border-transparent",
        )}
      >
        <div
          style={fullBleed.contentStyle}
          className="flex h-16 items-center gap-3"
        >
          <Link
            href={backHref}
            aria-label={backLabel}
            className={cn(
              "inline-flex shrink-0 items-center gap-2 text-xs font-medium uppercase tracking-wider transition-colors",
              isSticky
                ? "text-muted-foreground hover:text-foreground"
                : "text-white/75 hover:text-white",
            )}
          >
            <ArrowLeft className="size-4" />
            {!isSticky && backLabel}
          </Link>

          <div
            aria-hidden={!isSticky}
            className={cn(
              "flex min-w-0 flex-1 items-center gap-3 transition-opacity duration-200",
              isSticky ? "opacity-100" : "pointer-events-none opacity-0",
            )}
          >
            {loading ? (
              <Skeleton className="size-10 shrink-0 rounded-full" />
            ) : (
              <Avatar className="size-10 shrink-0">
                {avatar && (
                  <AvatarImage
                    src={avatar}
                    alt={name}
                    className="object-cover"
                  />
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
              {subtitle && (
                <p className="truncate text-xs text-muted-foreground">
                  {subtitle}
                </p>
              )}
            </div>
          </div>

          <NotificationsMenu
            triggerClassName={cn(
              "relative size-9 shrink-0 rounded-full active:scale-[0.97] [&_svg]:size-[18px]!",
              isSticky
                ? "text-foreground"
                : // Backed so it stays readable over whatever scrolls under the transparent bar.
                  "bg-black/30 text-white backdrop-blur-sm hover:bg-black/50 hover:text-white aria-expanded:bg-black/50 aria-expanded:text-white",
            )}
          />
        </div>
      </div>
    </div>
  );
}
