"use client";

import { ArtistBioSkeleton } from "@/components/artist-bio";
import { Skeleton } from "@/components/ui/skeleton";

import { ArtistProfileHeader } from "./artist-profile-header";
import { ArtistStatsGrid } from "./artist-stats-grid";

export function ArtistAnalyticsSkeleton({ campaignId }: { campaignId: string }) {
  return (
    <div className="relative mx-auto mb-[80px] w-full max-w-7xl">
      <ArtistProfileHeader campaignId={campaignId} loading />
      <div className="mt-[60px] space-y-[20px]">
        <ArtistBioSkeleton />
        <ArtistStatsGrid platforms={[]} growthDays={0} loading />
        <Skeleton className="h-[320px] w-full rounded-[8px]" />
      </div>
    </div>
  );
}
