"use client";

import { Plus } from "lucide-react";
import { useRef } from "react";
import { Button } from "@/components/ui/button";
import { PHOTO_TYPES } from "@/hooks/canopy/use-new-photos";

interface PickPhotosButtonProps extends Pick<React.ComponentProps<typeof Button>, "variant" | "disabled"> {
  children: React.ReactNode;
  onPick: (files: File[]) => void;
}

export function PickPhotosButton({ children, onPick, ...button }: PickPhotosButtonProps) {
  const input = useRef<HTMLInputElement>(null);
  return (
    <>
      <input
        ref={input}
        type="file"
        multiple
        hidden
        accept={PHOTO_TYPES.join(",")}
        aria-label="Photos to add"
        onChange={(event) => {
          onPick([...(event.target.files ?? [])]);
          // Lets the same file be picked again after it's taken out.
          event.target.value = "";
        }}
      />
      <Button type="button" size="lg" onClick={() => input.current?.click()} {...button}>
        <Plus /> {children}
      </Button>
    </>
  );
}
