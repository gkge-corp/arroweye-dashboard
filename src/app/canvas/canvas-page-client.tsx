"use client";

import { ArtistTile, ArtistTileSkeleton } from "./_components/artist-tile";
import { LoadMoreSentinel } from "@/app/(dashboard)/campaigns/notifications/load-more-sentinel";
import { useCanvasArtists } from "./hooks/use-canvas-artists";

const SKELETON_COUNT = 8;

export default function CanvasPageClient() {
  const {
    query,
    setQuery,
    artists,
    hasArtists,
    hasMore,
    loadMore,
    isLoading,
    isError,
  } = useCanvasArtists();

  return (
    <div>
      <header className="mx-auto flex max-w-7xl justify-center px-4 pt-8 sm:px-6">
        <input
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Find an artiste profile"
          aria-label="Find an artiste profile"
          className="w-full max-w-sm rounded-full bg-muted px-6 py-3 text-sm text-foreground placeholder:text-muted-foreground outline-none focus:ring-2 focus:ring-ring"
        />
      </header>

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
        {isError ? (
          <p className="py-20 text-center text-sm text-muted-foreground">
            We couldn&apos;t load artists. Please try again shortly.
          </p>
        ) : !isLoading && !hasArtists ? (
          <p className="py-20 text-center text-sm text-muted-foreground">
            No artists match &ldquo;{query}&rdquo;.
          </p>
        ) : (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 lg:gap-8">
            {isLoading
              ? Array.from({ length: SKELETON_COUNT }, (_, index) => (
                  <ArtistTileSkeleton key={index} />
                ))
              : artists.map((artist) => (
                  <ArtistTile key={artist.id} artist={artist} />
                ))}
          </div>
        )}

        {!isLoading && hasMore && (
          // Keyed so it re-observes after each batch, in case it is still on screen.
          <LoadMoreSentinel key={artists.length} onVisible={loadMore} />
        )}
      </main>
    </div>
  );
}
