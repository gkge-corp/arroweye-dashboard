import { Info } from "lucide-react";

import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";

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
      className="rounded-[8px] border bg-card p-[22px] font-SansFlex text-card-foreground"
      style={{ borderColor: rgb(stat.color) }}
    >
      <div className="flex items-center gap-1.5">
        <p className="text-sm text-muted-foreground">{stat.label}</p>
        <Tooltip>
          <TooltipTrigger asChild>
            <button
              type="button"
              aria-label={`About ${stat.label}`}
              className="rounded-full text-muted-foreground outline-none transition-colors hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"
            >
              <Info className="size-4" aria-hidden="true" />
            </button>
          </TooltipTrigger>
          <TooltipContent className="max-w-64">{stat.description}</TooltipContent>
        </Tooltip>
      </div>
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
  const stats = readEpkStats(platforms).filter(
    (stat) => stat.label !== "Subscribers",
  );
  if (!stats.some((stat) => stat.value > 0)) return null;

  return (
    <div className="grid grid-cols-1 gap-[20px] sm:grid-cols-3">
      {stats.map((stat) => (
        <EpkStatCard key={stat.label} stat={stat} />
      ))}
    </div>
  );
}
