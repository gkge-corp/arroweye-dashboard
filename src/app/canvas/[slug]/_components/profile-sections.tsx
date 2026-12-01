import type { ReactNode } from "react";

import { ArtistAudienceCard } from "@/components/campaigns/artist-analytics/artist-audience-card";
import { ArtistTopTracksCard } from "@/components/campaigns/artist-analytics/artist-top-tracks-card";
import type { ArtistProfile } from "@/types/api";

const releaseDate = (value: string) =>
  new Date(`${value}T00:00:00Z`).toLocaleDateString("en-US", {
    timeZone: "UTC",
    month: "long",
    day: "numeric",
    year: "numeric",
  });

function Panel({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="rounded-lg border p-5">
      <h2 className="border-b border-border pb-3 text-sm font-medium text-foreground">{title}</h2>
      <div className="pt-4">{children}</div>
    </section>
  );
}

function Artwork({ src, size }: { src: string | null; size: string }) {
  return src ? (
    // eslint-disable-next-line @next/next/no-img-element -- provider artwork comes from many hosts
    <img src={src} alt="" className={`${size} shrink-0 rounded-sm object-cover`} />
  ) : (
    <div className={`${size} shrink-0 rounded-sm bg-muted`} />
  );
}

export function LatestRelease({ release }: { release: NonNullable<ArtistProfile["latestRelease"]> }) {
  return (
    <Panel title="Latest release">
      <div className="flex items-center gap-4">
        <Artwork src={release.image} size="size-20" />
        <div className="min-w-0">
          <p className="truncate font-semibold text-foreground">{release.title}</p>
          <p className="truncate text-sm text-muted-foreground">{release.artists}</p>
          <p className="mt-1 text-xs text-muted-foreground">{releaseDate(release.releaseDate)}</p>
        </div>
      </div>
    </Panel>
  );
}

export function Collaborations({ names }: { names: string[] }) {
  return (
    <Panel title="Collaborations">
      <ul className="flex flex-wrap gap-2">
        {names.map((name) => (
          <li key={name} className="rounded bg-foreground px-2.5 py-1 text-xs text-background">
            {name}
          </li>
        ))}
      </ul>
    </Panel>
  );
}

const cardClassName = "rounded-lg border p-5";

/** Top tracks beside listener cities and countries, as on the campaign artist page. */
export function ListeningSections({ profile }: { profile: ArtistProfile }) {
  const { topTracks, audience } = profile;
  const hasAudience = audience.cities.length > 0 || audience.countries.length > 0;
  if (topTracks.length === 0 && !hasAudience) return null;

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
      {topTracks.length > 0 && (
        <div className={cardClassName}>
          <ArtistTopTracksCard tracks={topTracks} />
        </div>
      )}
      {hasAudience && (
        <div className={`${cardClassName} lg:col-span-2`}>
          <ArtistAudienceCard cities={audience.cities} countries={audience.countries} />
        </div>
      )}
    </div>
  );
}
