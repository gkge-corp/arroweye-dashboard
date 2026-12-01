import type { ArtistPlatformStats } from "../hooks/use-artist-profile";

export interface ArtistEpk {
  name: string;
  /** Inlined data URL, so the PDF can draw it without CORS. */
  photo: string | null;
  bio: string | null;
  genres: string[];
  links: { code: string; label: string; url: string }[];
  canvasSlug: string | null;
  platforms: ArtistPlatformStats[];
  markets: { primary: string | null; secondary: string | null };
  collaborators: string[];
}

export interface EpkStat {
  label: string;
  description: string;
  value: number;
  color: [number, number, number];
}

// The stat cards' bars are decoration, as in the reference design, not a data series.
export const BAR_PATTERN = [
  0.55, 0.5, 0.45, 0.6, 0.52, 0.7, 0.66, 0.62, 0.58, 0.6, 0.54, 0.5, 0.46,
  0.48, 0.44, 0.5, 0.56, 0.6, 0.64, 0.58, 0.52, 0.5, 0.56, 0.62, 0.7, 0.8,
];

const sum = (
  platforms: ArtistPlatformStats[],
  pick: (platform: ArtistPlatformStats) => number | null,
) => platforms.reduce((total, platform) => total + (pick(platform) ?? 0), 0);

export const readEpkStats = (platforms: ArtistPlatformStats[]): EpkStat[] => [
  {
    label: "Lifetime Streams",
    description:
      "Estimated streams across the major DSPs, updated quarterly.",
    value: sum(platforms, (platform) => platform.streams),
    color: [234, 88, 12],
  },
  {
    label: "Lifetime Views",
    description:
      "Estimated views of the artist's YouTube videos, updated quarterly.",
    value: sum(platforms, (platform) => platform.views),
    color: [219, 39, 119],
  },
  {
    label: "Audience Reach",
    description:
      "Estimated followers across the major social platforms, updated quarterly.",
    value: sum(platforms, (platform) => platform.followers),
    color: [147, 51, 234],
  },
  {
    label: "Subscribers",
    description:
      "Estimated subscribers to the artist's YouTube channel, updated quarterly.",
    value: platforms.find((platform) => platform.code === "youtube")?.followers ?? 0,
    color: [202, 138, 4],
  },
];

const UNITS = [
  { size: 1e9, suffix: "B" },
  { size: 1e6, suffix: "M" },
  { size: 1e3, suffix: "K" },
];

/** Rounds down so the "+" stays true: 3,412,000,000 → "3.4B+". */
export const formatEpkValue = (value: number) => {
  if (value <= 0) return "—";
  const unit = UNITS.find(({ size }) => value >= size);
  if (!unit) return `${value}+`;
  const scaled = Math.floor((value / unit.size) * 10) / 10;
  return `${scaled}${unit.suffix}+`;
};

export const epkFileName = (name: string) =>
  `${name.trim().replace(/[^\w-]+/g, "_") || "Artist"}_EPK.pdf`;
