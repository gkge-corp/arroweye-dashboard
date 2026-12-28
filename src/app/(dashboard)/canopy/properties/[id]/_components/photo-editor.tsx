"use client";

import { ArrowLeft, ArrowRight, Trash2 } from "lucide-react";
import { ConfirmDialog } from "@/app/(dashboard)/chaser/_components/confirm-dialog";
import { inputClassName } from "@/app/(dashboard)/chaser/_components/field-classes";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import type { usePropertyPhotos } from "@/hooks/canopy/use-property-photos";
import { cn } from "@/lib/utils";
import type { CanopyPhoto } from "@/types/canopy-reports";
import { PhotoImage } from "./photo-image";

/** Every photo with its caption, order and visibility. A caption saves when you leave it. */
export function PhotoEditor({ photos, gallery }: { photos: CanopyPhoto[]; gallery: ReturnType<typeof usePropertyPhotos> }) {
  return (
    <ol className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
      {photos.map((photo, index) => {
        const name = photo.caption ?? `photo ${index + 1}`;
        return (
          <li key={photo.id} className="space-y-2 rounded-xl border border-zinc-200 p-3 dark:border-zinc-800">
            <PhotoImage
              photo={photo}
              className={cn("block aspect-[4/3] w-full rounded-lg bg-zinc-100 object-cover dark:bg-zinc-800", !photo.is_visible && "opacity-50")}
            />
            <input
              key={photo.caption}
              aria-label={`Caption for photo ${index + 1}`}
              placeholder="Add a caption"
              maxLength={200}
              defaultValue={photo.caption ?? ""}
              onBlur={(event) => event.target.value.trim() !== (photo.caption ?? "") && gallery.setCaption(photo.id, event.target.value)}
              className={cn(inputClassName, "h-9 text-[13px]")}
            />
            <div className="flex items-center justify-between gap-2">
              <label className="flex items-center gap-2 text-[13px] text-zinc-600 dark:text-zinc-300">
                <Switch checked={photo.is_visible} disabled={gallery.isBusy} onCheckedChange={(isVisible) => gallery.setVisible(photo.id, isVisible)} />
                Visible
              </label>
              <div className="flex gap-1">
                <Button variant="ghost" size="icon-lg" aria-label={`Move ${name} earlier`} disabled={!index || gallery.isBusy} onClick={() => gallery.move(index, -1)}>
                  <ArrowLeft />
                </Button>
                <Button
                  variant="ghost"
                  size="icon-lg"
                  aria-label={`Move ${name} later`}
                  disabled={index === photos.length - 1 || gallery.isBusy}
                  onClick={() => gallery.move(index, 1)}
                >
                  <ArrowRight />
                </Button>
                <ConfirmDialog title="Delete this photo?" description="This permanently deletes the photo for everyone. It can't be undone." confirmLabel="Delete photo" isDestructive onConfirm={() => gallery.remove(photo.id)}>
                  <Button variant="ghost" size="icon-lg" aria-label={`Delete ${name}`} disabled={gallery.isBusy}>
                    <Trash2 />
                  </Button>
                </ConfirmDialog>
              </div>
            </div>
          </li>
        );
      })}
    </ol>
  );
}
