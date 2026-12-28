const LONGEST_SIDE = 1920;
const JPEG_QUALITY = 0.8;

export const UNREADABLE_PHOTO = "This photo couldn't be opened. Try another copy of it.";

/** A JPG small enough to upload on a slow connection. Phone photos drop from several MB to a few hundred KB. */
export async function shrinkPhoto(file: File) {
  const image = await createImageBitmap(file).catch((cause) => {
    throw new Error(UNREADABLE_PHOTO, { cause });
  });
  const scale = Math.min(1, LONGEST_SIDE / Math.max(image.width, image.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(image.width * scale);
  canvas.height = Math.round(image.height * scale);
  const context = canvas.getContext("2d");
  if (!context) throw new Error("This browser can't resize photos.");
  // JPG has no transparency; without this, clear areas turn black.
  context.fillStyle = "#fff";
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.drawImage(image, 0, 0, canvas.width, canvas.height);
  image.close();
  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/jpeg", JPEG_QUALITY));
  if (!blob) throw new Error(UNREADABLE_PHOTO);
  return new File([blob], `${file.name.replace(/\.[^.]+$/, "")}.jpg`, { type: blob.type });
}
