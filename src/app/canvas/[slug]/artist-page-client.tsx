"use client";

import Link from "next/link";

import { ArtistStatsGrid } from "@/components/campaigns/artist-analytics/artist-stats-grid";
import { FollowerGrowthCard } from "@/components/campaigns/artist-analytics/follower-growth-card";

import { ArtistBio } from "./_components/artist-bio";
import { DETAILS_ID, ProfileHero } from "./_components/profile-hero";
import { Collaborations, LatestRelease, ListeningSections } from "./_components/profile-sections";
import { ProfileSidebar } from "./_components/profile-sidebar";
import { useArtistBio } from "./hooks/use-artist-bio";
import { useArtistGrowth } from "./hooks/use-artist-growth";
import { useArtistPage } from "./hooks/use-artist-page";

const SKELETON_COUNT = 4;

function PageMessage({ children }: { children: string }) {
  return (
    <div className="flex flex-col items-center gap-4 py-24 text-center">
      <p className="text-sm text-neutral-400">{children}</p>
      <Link href="/canvas" className="text-sm font-medium text-[#31bc86] hover:underline">
        Back to all artists
      </Link>
    </div>
  );
}

export default function ArtistPageClient({ slug }: { slug: string }) {
  const { artist, profile, isLoading, isNotFound, isError } = useArtistPage(slug);
  const growth = useArtistGrowth(slug, Boolean(profile));
  const { bio, isBioLoading } = useArtistBio(slug, profile?.bio ?? null, Boolean(profile));

  return (
    <div className="dark min-h-screen bg-neutral-900">
      <ProfileHero
        name={artist?.name}
        imageUrl={profile?.avatar ?? artist?.image_url}
        verified={artist?.verified}
        genres={profile?.genres}
        isLoading={isLoading}
      />

      <main id={DETAILS_ID} className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
        {isNotFound ? (
          <PageMessage>We couldn&apos;t find this artist.</PageMessage>
        ) : isError ? (
          <PageMessage>We couldn&apos;t load this artist. Please try again shortly.</PageMessage>
        ) : isLoading || !artist ? (
          <div className="grid gap-4 sm:grid-cols-2">
            {Array.from({ length: SKELETON_COUNT }, (_, index) => (
              <div key={index} className="h-48 animate-pulse rounded-lg bg-neutral-800" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-[240px_minmax(0,1fr)]">
            <ProfileSidebar artist={artist} />

            <div className="min-w-0 space-y-6">
              {isBioLoading ? (
                <div className="space-y-2">
                  <div className="h-4 w-full animate-pulse rounded bg-neutral-800" />
                  <div className="h-4 w-11/12 animate-pulse rounded bg-neutral-800" />
                  <div className="h-4 w-3/4 animate-pulse rounded bg-neutral-800" />
                </div>
              ) : (
                bio && <ArtistBio bio={bio} />
              )}

              {profile && (
                <>
                  <ArtistStatsGrid
                    platforms={profile.platforms}
                    growth={growth.growth}
                    growthDays={growth.range}
                    growthLoading={growth.isHistoryLoading}
                    className="md:grid-cols-3"
                  />
                  <FollowerGrowthCard
                    platforms={growth.platforms}
                    points={growth.points}
                    range={growth.range}
                    onRangeChange={growth.setRange}
                    summary={growth.summary}
                    summaryLoading={growth.isSummaryLoading}
                    loading={growth.isHistoryLoading}
                    hasError={growth.hasHistoryError}
                  />
                </>
              )}

              {profile?.latestRelease && <LatestRelease release={profile.latestRelease} />}
              {profile && profile.collaborators.length > 0 && <Collaborations names={profile.collaborators} />}
              {profile && <ListeningSections profile={profile} />}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
