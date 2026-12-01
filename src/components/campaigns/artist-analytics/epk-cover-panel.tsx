"use client";

import { useRef, useState, type DragEvent } from "react";
import { Download, ImagePlus, Loader2, RotateCcw } from "lucide-react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface EpkCoverPanelProps {
  artistName: string;
  defaultImage?: string | null;
  cover: string | null;
  isProcessing: boolean;
  isDownloading: boolean;
  onSelectFile: (file: File) => void;
  onClearCover: () => void;
  onDownload: () => void;
}

/** A preview of the EPK cover the user can swap by clicking or dropping a photo. */
export function EpkCoverPanel({
  artistName,
  defaultImage,
  cover,
  isProcessing,
  isDownloading,
  onSelectFile,
  onClearCover,
  onDownload,
}: EpkCoverPanelProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const image = cover ?? defaultImage ?? null;
  const isBusy = isProcessing || isDownloading;

  const handleDrop = (event: DragEvent<HTMLButtonElement>) => {
    event.preventDefault();
    setIsDragging(false);
    const file = event.dataTransfer.files[0];
    if (file && !isBusy) onSelectFile(file);
  };

  return (
    <div className="flex flex-col gap-3 text-sm">
      <button
        type="button"
        disabled={isBusy}
        onClick={() => inputRef.current?.click()}
        onDragOver={(event) => {
          event.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={handleDrop}
        aria-label={image ? "Replace cover photo" : "Add cover photo"}
        className={cn(
          "group relative aspect-[11/8.5] w-full overflow-hidden rounded-lg bg-muted outline-none transition-shadow focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-wait",
          isDragging && "ring-2 ring-[#31bc86]",
        )}
      >
        {image ? (
          <>
            {/* eslint-disable-next-line @next/next/no-img-element -- data URLs and provider images */}
            <img
              src={image}
              alt=""
              className="absolute inset-0 size-full object-cover"
            />
            <span className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />
            <span className="absolute bottom-3 left-3 max-w-[70%] truncate text-left text-xl font-bold uppercase tracking-tight text-white">
              {artistName}
            </span>
          </>
        ) : (
          <span className="absolute inset-0 flex flex-col items-center justify-center gap-1.5 text-muted-foreground">
            <ImagePlus className="size-6" aria-hidden="true" />
            <span className="text-xs">Add a cover photo</span>
          </span>
        )}

        <span
          className={cn(
            "absolute inset-0 flex items-center justify-center gap-1.5 bg-black/45 text-xs font-medium text-white opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100",
            (isDragging || isProcessing) && "opacity-100",
            !image && !isDragging && !isProcessing && "hidden",
          )}
        >
          {isProcessing ? (
            <Loader2 className="size-4 animate-spin" aria-hidden="true" />
          ) : (
            <ImagePlus className="size-4" aria-hidden="true" />
          )}
          {isProcessing
            ? "Preparing photo…"
            : isDragging
              ? "Drop to use this photo"
              : "Replace photo"}
        </span>
      </button>

      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        className="hidden"
        onChange={(event) => {
          const file = event.target.files?.[0];
          if (file) onSelectFile(file);
          event.target.value = "";
        }}
      />

      <div className="flex items-center justify-between gap-2">
        <p className="text-xs text-muted-foreground">
          {cover ? "Using your photo" : "Choose or drop a photo to change the cover"}
        </p>
        {cover && (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            disabled={isBusy}
            onClick={onClearCover}
            className="h-7 shrink-0 gap-1 px-2 text-xs"
          >
            <RotateCcw className="size-3.5" aria-hidden="true" />
            Reset
          </Button>
        )}
      </div>

      <Button
        type="button"
        disabled={isBusy}
        onClick={onDownload}
        className="h-10 w-full gap-2 rounded-full bg-zinc-950 text-sm text-white hover:bg-orange-500 dark:bg-zinc-100 dark:text-zinc-950"
      >
        {isDownloading ? (
          <Loader2 className="size-4 animate-spin" aria-hidden="true" />
        ) : (
          <Download className="size-4" aria-hidden="true" />
        )}
        {isDownloading ? "Preparing EPK…" : "Download EPK"}
      </Button>
    </div>
  );
}
