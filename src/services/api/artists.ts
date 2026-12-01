import apiRequest from "@/Server/Api";
import type {
  FollowerHistory,
  FollowerRange,
} from "@/lib/music-analytics/artist/follower-growth";
import type { ArtistEpk } from "@/components/campaigns/artist-analytics/epk/artist-epk";
import type { ArtistPage, ArtistPageData } from "@/types/api";

// Public: the canvas page loads artists without a session.
export const getArtists = async (): Promise<ArtistPage> =>
  apiRequest<ArtistPage>({
    method: "GET",
    url: "/api/artists",
    params: { page_size: 1000 },
    requireToken: false,
  });

export const getArtistPage = async (slug: string): Promise<ArtistPageData> =>
  apiRequest<ArtistPageData>({
    method: "GET",
    url: `/api/artists/${encodeURIComponent(slug)}`,
    requireToken: false,
    // The page shows its own not-found state instead of a toast.
    skipErrorHandling: true,
  });

export const getArtistFollowerHistory = async (
  slug: string,
  days: FollowerRange,
): Promise<FollowerHistory> =>
  apiRequest<FollowerHistory>({
    method: "GET",
    url: `/api/artists/${encodeURIComponent(slug)}/follower-history`,
    params: { days },
    requireToken: false,
    skipErrorHandling: true,
  });

// The page falls back to the provider bio when this fails, so there's no toast.
export const getArtistBio = async (
  slug: string,
): Promise<{ bio: string | null }> =>
  apiRequest<{ bio: string | null }>({
    method: "GET",
    url: `/api/artists/${encodeURIComponent(slug)}/bio`,
    requireToken: false,
    skipErrorHandling: true,
  });

// The page hides the summary when it fails, so there's no toast.
export const getArtistSummary = async (
  slug: string,
  days: FollowerRange,
): Promise<{ summary: string | null }> =>
  apiRequest<{ summary: string | null }>({
    method: "GET",
    url: `/api/artists/${encodeURIComponent(slug)}/summary`,
    params: { days },
    requireToken: false,
    skipErrorHandling: true,
  });

// The download button shows its own error toast.
export const getArtistEpk = async (slug: string): Promise<ArtistEpk> =>
  apiRequest<ArtistEpk>({
    method: "GET",
    url: `/api/artists/${encodeURIComponent(slug)}/epk`,
    requireToken: false,
    skipErrorHandling: true,
  });
