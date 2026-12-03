"use client";

import { useEffect } from "react";
import Link from "next/link";

import { ArtistStatsGrid } from "@/components/campaigns/artist-analytics/artist-stats-grid";
import { FollowerGrowthCard } from "@/components/campaigns/artist-analytics/follower-growth-card";
import { EpkStatsRow } from "@/components/campaigns/artist-analytics/epk-stats-row";
import { AudienceMetricsAccordion } from "@/components/campaigns/artist-analytics/audience-metrics-accordion";

import { ArtistBio, ArtistBioSkeleton } from "@/components/artist-bio";
import { DownloadEpkButton } from "@/components/campaigns/artist-analytics/download-epk-button";
import { useEpkDownload } from "@/components/campaigns/artist-analytics/hooks/use-artist-epk-download";
import { getArtistEpk } from "@/services/api/artists";
import { ProfileHero } from "./_components/profile-hero";
import {
  Collaborations,
  LatestRelease,
  ListeningSections,
} from "./_components/profile-sections";
import { ProfileSidebar } from "./_components/profile-sidebar";
import { useArtistBio } from "./hooks/use-artist-bio";
import { useArtistGrowth } from "./hooks/use-artist-growth";
import { useArtistPage } from "./hooks/use-artist-page";

const SKELETON_COUNT = 4;

function PageMessage({ children }: { children: string }) {
  return (
    <div className="flex flex-col items-center gap-4 py-24 text-center">
      <p className="text-sm text-muted-foreground">{children}</p>
      <Link
        href="/canvas"
        className="text-sm font-medium text-[#31bc86] hover:underline"
      >
        Back to all artists
      </Link>
    </div>
  );
}

export default function ArtistPageClient({ slug }: { slug: string }) {
  const { artist, profile, isLoading, isNotFound, isError } =
    useArtistPage(slug);
  const growth = useArtistGrowth(slug, Boolean(profile));
  const { bio, isBioLoading } = useArtistBio(
    slug,
    profile?.bio ?? null,
    Boolean(profile),
  );
  const epk = useEpkDownload(() => getArtistEpk(slug));

  useEffect(() => {
    if (artist?.name) document.title = `${artist.name} - Arroweye`;
  }, [artist?.name]);

  return (
    <div>
      <ProfileHero
        name={artist?.name}
        imageUrl={profile?.avatar ?? artist?.image_url}
        verified={artist?.verified}
        genres={profile?.genres}
        isLoading={isLoading}
        action={
          artist && (
            <DownloadEpkButton
              artistName={artist.name}
              defaultImage={profile?.avatar ?? artist.image_url}
              loading={epk.isDownloading}
              onDownload={epk.downloadEpk}
            />
          )
        }
      />

      <main className="py-10">
        {isNotFound ? (
          <PageMessage>We couldn&apos;t find this artist.</PageMessage>
        ) : isError ? (
          <PageMessage>
            We couldn&apos;t load this artist. Please try again shortly.
          </PageMessage>
        ) : isLoading || !artist ? (
          <div className="grid gap-4 sm:grid-cols-2">
            {Array.from({ length: SKELETON_COUNT }, (_, index) => (
              <div
                key={index}
                className="h-48 animate-pulse rounded-lg bg-muted"
              />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-[240px_minmax(0,1fr)]">
            <ProfileSidebar artist={artist} />

            <div className="min-w-0 space-y-6">
              {isBioLoading ? (
                <ArtistBioSkeleton />
              ) : (
                bio && <ArtistBio bio={bio} />
              )}

              {profile && (
                <>
                  <EpkStatsRow platforms={profile.platforms} />
                  <AudienceMetricsAccordion>
                    <ArtistStatsGrid
                      platforms={profile.platforms}
                      growth={growth.growth}
                      growthDays={growth.range}
                      growthLoading={growth.isHistoryLoading}
                      className="md:grid-cols-3"
                    />
                  </AudienceMetricsAccordion>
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

              {profile?.latestRelease && (
                <LatestRelease release={profile.latestRelease} />
              )}
              {profile && profile.collaborators.length > 0 && (
                <Collaborations names={profile.collaborators} />
              )}
              {profile && <ListeningSections profile={profile} />}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
