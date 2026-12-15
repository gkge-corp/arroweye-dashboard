"use client";

import { useState } from "react";
import { toast } from "sonner";

import { MAILER_IMAGE_MAX_BYTES, MAILER_IMAGE_TYPES } from "@/lib/mailer/limits";
import { createInvitationImageUpload } from "@/services/api/chaser-invitations";

export interface InvitationImage {
  /** Missing when reopened from a saved invitation: it's already in storage. */
  file?: File;
  name: string;
  previewUrl: string;
  /** Set once uploaded at send time, so a test then a real send upload once. */
  key?: string;
}

const validateImageFile = (file: File) => {
  if (!MAILER_IMAGE_TYPES.includes(file.type)) {
    return "Use a PNG, JPG, GIF or WebP image.";
  }
  if (file.size > MAILER_IMAGE_MAX_BYTES) {
    return "Images must be 5MB or smaller.";
  }
  return null;
};

const uploadImageFile = async (file: File) => {
  const upload = await createInvitationImageUpload(file.name);
  const response = await fetch(upload.upload_url, {
    method: "PUT",
    headers: { "Content-Type": upload.content_type },
    body: file,
  });
  if (!response.ok) throw new Error("The image could not be uploaded.");

  return upload.key;
};

/** The hero image stays in the page until a send needs it in storage. */
export const useInvitationImage = () => {
  const [image, setImage] = useState<InvitationImage | null>(null);

  const removeImage = () => {
    if (image?.file) URL.revokeObjectURL(image.previewUrl);
    setImage(null);
  };

  const pickImage = (file: File) => {
    const error = validateImageFile(file);
    if (error) {
      toast.error(error);
      return;
    }

    removeImage();
    setImage({ file, name: file.name, previewUrl: URL.createObjectURL(file) });
  };

  /** Uploads on first use and returns the storage key; undefined when there's no image. */
  const ensureImageUploaded = async () => {
    if (!image) return undefined;
    if (image.key) return image.key;
    if (!image.file) return undefined;

    const key = await uploadImageFile(image.file);
    setImage((current) =>
      current?.previewUrl === image.previewUrl ? { ...current, key } : current,
    );
    return key;
  };

  const setStoredImage = (key: string, previewUrl: string) => {
    removeImage();
    setImage({ name: "Saved image", previewUrl, key });
  };

  return { image, pickImage, removeImage, ensureImageUploaded, setStoredImage };
};
