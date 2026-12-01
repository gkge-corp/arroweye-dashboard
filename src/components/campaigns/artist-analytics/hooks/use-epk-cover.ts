"use client";

import { useState } from "react";
import { toast } from "sonner";

const MAX_FILE_BYTES = 15 * 1024 * 1024;
const MAX_EDGE = 2000;

const readImage = (file: File) =>
  new Promise<HTMLImageElement>((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const image = new Image();
    image.onload = () => {
      URL.revokeObjectURL(url);
      resolve(image);
    };
    image.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("That image couldn't be opened. Try a JPG or PNG."));
    };
    image.src = url;
  });

// The PDF only embeds JPEG and PNG, so every pick is redrawn as a JPEG,
// scaled down so a phone photo doesn't bloat the file.
const toCoverDataUrl = async (file: File) => {
  const image = await readImage(file);
  const scale = Math.min(
    1,
    MAX_EDGE / Math.max(image.naturalWidth, image.naturalHeight),
  );
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(image.naturalWidth * scale);
  canvas.height = Math.round(image.naturalHeight * scale);
  const context = canvas.getContext("2d");
  if (!context) throw new Error("That image couldn't be prepared.");
  context.drawImage(image, 0, 0, canvas.width, canvas.height);
  return canvas.toDataURL("image/jpeg", 0.9);
};

/** The cover photo the user picked for their EPK, or null for the artist's own photo. */
export function useEpkCover() {
  const [cover, setCover] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);

  const selectFile = async (file: File) => {
    if (!file.type.startsWith("image/")) {
      toast.error("Choose an image file.");
      return;
    }
    if (file.size > MAX_FILE_BYTES) {
      toast.error("Choose an image under 15 MB.");
      return;
    }

    setIsProcessing(true);
    try {
      setCover(await toCoverDataUrl(file));
    } catch (error) {
      console.error("EPK cover failed:", error);
      toast.error(
        error instanceof Error ? error.message : "That image couldn't be used.",
      );
    } finally {
      setIsProcessing(false);
    }
  };

  return { cover, isProcessing, selectFile, clearCover: () => setCover(null) };
}
