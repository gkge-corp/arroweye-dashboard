import type { ArtistPlatformStats } from "./hooks/use-artist-profile";
import {
  BAR_PATTERN,
  formatEpkValue,
  readEpkStats,
  type EpkStat,
} from "./epk/artist-epk";

const rgb = (color: EpkStat["color"]) => `rgb(${color.join(",")})`;

function EpkStatCard({ stat }: { stat: EpkStat }) {
  return (
    <div
      className="rounded-[8px] border bg-[#0a0a0a] p-[22px] font-SansFlex text-white"
      style={{ borderColor: rgb(stat.color) }}
    >
      <p className="text-sm text-[#dcdcdc]">{stat.label}</p>
      <p className="mt-3 text-5xl font-bold">{formatEpkValue(stat.value)}</p>
      <div className="mt-6 flex h-20 items-end justify-between" aria-hidden="true">
        {BAR_PATTERN.map((level, index) => (
          <span
            key={index}
            className="w-[2px]"
            style={{ height: `${level * 100}%`, background: rgb(stat.color) }}
          />
        ))}
      </div>
    </div>
  );
}

/** The headline totals from the EPK, drawn like its stat cards. */
export function EpkStatsRow({ platforms }: { platforms: ArtistPlatformStats[] }) {
  const stats = readEpkStats(platforms);
  if (!stats.some((stat) => stat.value > 0)) return null;

  return (
    <div className="grid grid-cols-1 gap-[20px] sm:grid-cols-2">
      {stats.map((stat) => (
        <EpkStatCard key={stat.label} stat={stat} />
      ))}
    </div>
  );
}
