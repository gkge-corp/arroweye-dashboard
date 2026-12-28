"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import type { usePhotoViewer } from "@/hooks/canopy/use-property-photos";
import type { CanopyPhoto } from "@/types/canopy-reports";
import { PhotoImage } from "./photo-image";

/** One photo at a time, moved through with the buttons or the arrow keys. */
export function PhotoViewer({ photos, viewer }: { photos: CanopyPhoto[]; viewer: ReturnType<typeof usePhotoViewer> }) {
  const { index, close, previous, next } = viewer;
  const photo = index === null ? undefined : photos[index];

  return (
    <Dialog open={!!photo} onOpenChange={(isOpen) => !isOpen && close()}>
      {photo && index !== null && (
        <DialogContent
          className="gap-3 sm:max-w-3xl"
          onKeyDown={(event) => {
            if (event.key === "ArrowLeft") previous();
            if (event.key === "ArrowRight") next();
          }}
        >
          <DialogTitle className="pr-8 text-[15px]">{photo.caption ?? "Property photo"}</DialogTitle>
          <PhotoImage photo={photo} className="block h-[60vh] w-full rounded-lg bg-zinc-100 object-contain dark:bg-zinc-900" />
          <div className="flex items-center justify-between">
            <DialogDescription className="text-[13px] tabular-nums" aria-live="polite">
              {index + 1} of {photos.length}
            </DialogDescription>
            {photos.length > 1 && (
              <div className="flex gap-1">
                <Button variant="outline" size="lg" onClick={previous}>
                  <ChevronLeft /> Previous
                </Button>
                <Button variant="outline" size="lg" onClick={next}>
                  Next <ChevronRight />
                </Button>
              </div>
            )}
          </div>
        </DialogContent>
      )}
    </Dialog>
  );
}
