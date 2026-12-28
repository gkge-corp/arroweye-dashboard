"use client";

import { useQueryClient } from "@tanstack/react-query";
import { isAxiosError } from "axios";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { countOf } from "@/lib/canopy/format";
import { shrinkPhoto } from "@/lib/canopy/shrink-photo";
import { uploadCanopyPhoto } from "@/services/api/canopy-reports";
import { canopyPropertyKey } from "./use-canopy-reports";

export const PHOTO_TYPES = ["image/jpeg", "image/png", "image/webp"];
const MAX_PHOTO_BYTES = 10 * 1024 * 1024;

const problemWith = (file: File) => {
  if (!PHOTO_TYPES.includes(file.type)) return `${file.name}: use a JPG, PNG or WebP photo.`;
  if (file.size > MAX_PHOTO_BYTES) return `${file.name}: photos can be up to 10 MB.`;
  return null;
};

export interface NewPhoto {
  id: string;
  file: File;
  /** Shows the file from this device, before it's uploaded. */
  preview: string;
  caption: string;
  /** Why the last save of this photo failed. */
  problem: string | null;
}

/** Photos picked but not yet saved. Nothing leaves the device until they're saved. */
export function useNewPhotos(propertyId: number) {
  const queryClient = useQueryClient();
  const [photos, setPhotos] = useState<NewPhoto[]>([]);
  /** Which photo is being saved, counted from 1. */
  const [saving, setSaving] = useState<{ at: number; of: number } | null>(null);

  const previews = useRef(new Set<string>());
  const release = (preview: string) => {
    URL.revokeObjectURL(preview);
    previews.current.delete(preview);
  };
  useEffect(() => {
    const held = previews.current;
    return () => held.forEach((preview) => URL.revokeObjectURL(preview));
  }, []);

  const pick = (files: File[]) => {
    files.map(problemWith).forEach((problem) => problem && toast.error(problem));
    const picked = files
      .filter((file) => !problemWith(file))
      .map((file) => ({ id: crypto.randomUUID(), file, preview: URL.createObjectURL(file), caption: "", problem: null }));
    picked.forEach(({ preview }) => previews.current.add(preview));
    setPhotos((current) => [...current, ...picked]);
  };

  const change = (id: string, changes: Partial<NewPhoto>) => setPhotos((current) => current.map((photo) => (photo.id === id ? { ...photo, ...changes } : photo)));

  const remove = ({ id, preview }: NewPhoto) => {
    release(preview);
    setPhotos((current) => current.filter((photo) => photo.id !== id));
  };

  // One at a time, so they keep this order and a failure doesn't lose the rest. Any that fail stay to try again.
  const save = async () => {
    let added = 0;
    for (const [index, photo] of photos.entries()) {
      setSaving({ at: index + 1, of: photos.length });
      try {
        await uploadCanopyPhoto(propertyId, await shrinkPhoto(photo.file), photo.caption.trim());
        remove(photo);
        added += 1;
      } catch (error) {
        console.error("Photo upload failed:", error);
        const isKnown = error instanceof Error && !isAxiosError(error);
        change(photo.id, { problem: isKnown ? error.message : "This photo couldn't be saved. Try again." });
      }
    }
    setSaving(null);
    if (added) {
      toast.success(`Added ${countOf(added, "photo")}`);
      await queryClient.invalidateQueries({ queryKey: canopyPropertyKey(propertyId) });
    }
  };

  return {
    photos,
    saving,
    pick,
    setCaption: (id: string, caption: string) => change(id, { caption }),
    remove,
    discard: () => photos.forEach(remove),
    save: () => void save(),
  };
}
