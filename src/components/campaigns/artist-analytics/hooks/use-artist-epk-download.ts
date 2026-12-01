"use client";

import { useState } from "react";
import { toast } from "sonner";

import { epkFileName, type ArtistEpk } from "../epk/artist-epk";
import { loadEpkFonts } from "../epk/load-epk-fonts";
import { createEpkDocument, renderArtistEpk } from "../epk/render-artist-epk";
import {
  fetchArtistAnalytics,
  toArtistParams,
  type ArtistQuery,
} from "./fetch-artist-analytics";

/** Builds the artist's press kit PDF in the browser and saves it. */
export function useArtistEpkDownload(query: ArtistQuery) {
  const [isDownloading, setIsDownloading] = useState(false);

  const downloadEpk = async () => {
    if (!query.isrc || isDownloading) return;
    setIsDownloading(true);
    try {
      const epk = await fetchArtistAnalytics<ArtistEpk>(
        "artist-epk",
        toArtistParams(query),
      );
      const doc = createEpkDocument();
      const fonts = await loadEpkFonts(doc);
      const canvasUrl = epk.canvasSlug
        ? `${window.location.origin}/canvas/${epk.canvasSlug}`
        : null;
      renderArtistEpk(doc, fonts, epk, canvasUrl).save(epkFileName(epk.name));
    } catch (error) {
      console.error("EPK download failed:", error);
      toast.error(
        error instanceof Error ? error.message : "Could not create the EPK.",
      );
    } finally {
      setIsDownloading(false);
    }
  };

  return { downloadEpk, isDownloading };
}
