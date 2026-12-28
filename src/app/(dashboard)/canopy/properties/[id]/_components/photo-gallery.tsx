"use client";

import { Camera, EyeOff } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { usePhotoViewer, usePropertyPhotos } from "@/hooks/canopy/use-property-photos";
import type { CanopyPhoto } from "@/types/canopy-reports";
import { EmptyState } from "../../../_components/empty-state";
import { ReportSection } from "../../../_components/reports/report-section";
import { AddPhotosButton } from "./add-photos-button";
import { PhotoEditor } from "./photo-editor";
import { PhotoImage } from "./photo-image";
import { PhotoViewer } from "./photo-viewer";

function PhotoStrip({ photos, onOpen }: { photos: CanopyPhoto[]; onOpen: (index: number) => void }) {
  return (
    <ul className="flex snap-x gap-3 overflow-x-auto pb-1">
      {photos.map((photo, index) => (
        <li key={photo.id} className="w-60 shrink-0 snap-start sm:w-72">
          <button type="button" onClick={() => onOpen(index)} className="block w-full rounded-xl text-left outline-none focus-visible:ring-2 focus-visible:ring-brand-500/40">
            <span className="relative block">
              <PhotoImage photo={photo} className="block aspect-[4/3] w-full rounded-xl bg-zinc-100 object-cover dark:bg-zinc-800" />
              {!photo.is_visible && (
                <span className="absolute top-2 left-2 inline-flex items-center gap-1 rounded-md bg-black/70 px-1.5 py-0.5 text-[12px] text-white">
                  <EyeOff className="size-3" /> Hidden
                </span>
              )}
            </span>
            {photo.caption && <span className="mt-1.5 block truncate text-[13px] text-zinc-600 dark:text-zinc-300">{photo.caption}</span>}
          </button>
        </li>
      ))}
    </ul>
  );
}

export function PhotoGallery({ propertyId, photos }: { propertyId: number; photos: CanopyPhoto[] }) {
  const gallery = usePropertyPhotos(propertyId, photos);
  const viewer = usePhotoViewer(photos.length);
  const [isManaging, setManaging] = useState(false);
  const addButton = gallery.canManage && <AddPhotosButton propertyId={propertyId} />;

  if (!photos.length) {
    return (
      <ReportSection title="Photos">
        <EmptyState
          icon={<Camera className="size-6 text-zinc-400" />}
          title="No photos yet"
          description={gallery.canManage ? "Add photos of the building, its units or its condition. JPG, PNG or WebP, up to 10 MB each." : "Photos appear here once someone who manages this property adds them."}
          action={addButton}
        />
      </ReportSection>
    );
  }

  return (
    <ReportSection
      title="Photos"
      action={
        gallery.canManage && (
          <div className="flex gap-2">
            <Button variant="ghost" size="lg" aria-pressed={isManaging} onClick={() => setManaging(!isManaging)}>
              {isManaging ? "Done" : "Manage"}
            </Button>
            {addButton}
          </div>
        )
      }
    >
      {isManaging ? <PhotoEditor photos={photos} gallery={gallery} /> : <PhotoStrip photos={photos} onOpen={viewer.open} />}
      <PhotoViewer photos={photos} viewer={viewer} />
    </ReportSection>
  );
}
