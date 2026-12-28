"use client";

import { Loader2, X } from "lucide-react";
import { inputClassName } from "@/app/(dashboard)/chaser/_components/field-classes";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useNewPhotos, type NewPhoto } from "@/hooks/canopy/use-new-photos";
import { countOf } from "@/lib/canopy/format";
import { cn } from "@/lib/utils";
import { PickPhotosButton } from "./pick-photos-button";

interface NewPhotoTileProps {
  photo: NewPhoto;
  isLocked: boolean;
  onCaption: (caption: string) => void;
  onRemove: () => void;
}

function NewPhotoTile({ photo, isLocked, onCaption, onRemove }: NewPhotoTileProps) {
  return (
    <li className="min-w-0 space-y-2">
      <div className="relative">
        {/* next/image can't show a file that is only on this device. */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={photo.preview} alt={photo.file.name} className={cn("aspect-[4/3] w-full rounded-lg bg-zinc-100 object-contain dark:bg-zinc-800", photo.problem && "ring-2 ring-red-500")} />
        <Button type="button" variant="secondary" size="icon-lg" className="absolute top-2 right-2 rounded-full shadow" aria-label={`Take out ${photo.file.name}`} disabled={isLocked} onClick={onRemove}>
          <X />
        </Button>
      </div>
      {photo.problem && (
        <p role="alert" className="text-[13px] text-red-600 dark:text-red-400">
          {photo.problem}
        </p>
      )}
      <input
        aria-label={`Caption for ${photo.file.name}`}
        placeholder="Add a caption (optional)"
        maxLength={200}
        value={photo.caption}
        disabled={isLocked}
        onChange={(event) => onCaption(event.target.value)}
        className={cn(inputClassName, "h-9 text-[13px]")}
      />
    </li>
  );
}

/** Picks photos and shows them to check and caption before anything is uploaded. */
export function AddPhotosButton({ propertyId }: { propertyId: number }) {
  const { photos, saving, pick, setCaption, remove, discard, save } = useNewPhotos(propertyId);
  const isSaving = saving !== null;

  return (
    <>
      <PickPhotosButton onPick={pick}>Add photos</PickPhotosButton>
      <Dialog open={photos.length > 0} onOpenChange={(isOpen) => !isOpen && !isSaving && discard()}>
        <DialogContent
          className="flex max-h-[calc(100dvh-2rem)] flex-col gap-0 overflow-hidden p-0 sm:max-w-2xl"
          // A stray click mustn't throw away the photos and captions.
          onInteractOutside={(event) => event.preventDefault()}
        >
          <DialogHeader className="border-b px-5 py-4 pr-12">
            <DialogTitle className="text-[16px]">Check your photos</DialogTitle>
            <DialogDescription className="text-[13px]">They&apos;re added to the gallery when you save.</DialogDescription>
          </DialogHeader>
          <ul className="grid min-h-0 flex-1 gap-4 overflow-y-auto p-5 sm:grid-cols-2">
            {photos.map((photo) => (
              <NewPhotoTile key={photo.id} photo={photo} isLocked={isSaving} onCaption={(caption) => setCaption(photo.id, caption)} onRemove={() => remove(photo)} />
            ))}
          </ul>
          <DialogFooter className="border-t px-5 py-3">
            <div className="sm:mr-auto *:w-full">
              <PickPhotosButton variant="ghost" disabled={isSaving} onPick={pick}>
                Add more
              </PickPhotosButton>
            </div>
            <Button type="button" variant="outline" size="lg" disabled={isSaving} onClick={discard}>
              Cancel
            </Button>
            <Button type="button" size="lg" disabled={isSaving} onClick={save}>
              {saving && <Loader2 className="animate-spin" />}
              {saving ? `Saving ${saving.at} of ${saving.of}…` : `Save ${countOf(photos.length, "photo")}`}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
