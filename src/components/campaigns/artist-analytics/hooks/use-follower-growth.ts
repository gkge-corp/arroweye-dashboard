"use client";

import React from "react";

import {
  summarizeFollowerGrowth,
  type FollowerPoint,
  type PlatformGrowth,
} from "@/lib/music-analytics/artist/follower-growth";

/** Each platform's growth over the loaded range, keyed by code for the stat tiles. */
export function useFollowerGrowth(
  platforms: { code: string; label: string }[],
  points: FollowerPoint[],
): Record<string, PlatformGrowth> {
  return React.useMemo(
    () =>
      Object.fromEntries(
        summarizeFollowerGrowth({ platforms, points }).map((growth) => [
          growth.code,
          growth,
        ]),
      ),
    [platforms, points],
  );
}
