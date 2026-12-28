import { ImageOff } from "lucide-react";
import type { CanopyPhoto } from "@/types/canopy-reports";

export function PhotoImage({ photo, className }: { photo: CanopyPhoto; className?: string }) {
  if (!photo.url) {
    return (
      <span className={className}>
        <span className="flex size-full items-center justify-center text-zinc-400">
          <ImageOff className="size-5" aria-label={photo.caption ?? photo.file_name} />
        </span>
      </span>
    );
  }
  // Signed links change on every load, so next/image couldn't cache them.
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={photo.url} alt={photo.caption ?? "Property photo"} loading="lazy" className={className} />;
}
