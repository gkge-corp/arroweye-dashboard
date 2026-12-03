"use client";

import { useState } from "react";

import { Skeleton } from "@/components/ui/skeleton";

export function ArtistBioSkeleton() {
  return (
    <div className="space-y-2">
      <Skeleton className="h-4 w-full" />
      <Skeleton className="h-4 w-11/12" />
      <Skeleton className="h-4 w-3/4" />
    </div>
  );
}

export function ArtistBio({ bio }: { bio: string }) {
  const [expanded, setExpanded] = useState(false);

  return (
    <div>
      <p className={`whitespace-pre-line leading-relaxed text-foreground/85 ${expanded ? "" : "line-clamp-4"}`}>
        {bio}
      </p>
      <button
        type="button"
        onClick={() => setExpanded((open) => !open)}
        className="mt-3 text-[16px] text-muted-foreground transition-colors hover:text-[#31bc86]"
      >
        {expanded ? "Show less" : "Read more"}
      </button>
    </div>
  );
}
