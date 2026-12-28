"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { editCanopyPhoto, orderCanopyPhotos, removeCanopyPhoto } from "@/services/api/canopy-reports";
import type { CanopyPhoto } from "@/types/canopy-reports";
import { canopyPropertyKey } from "./use-canopy-reports";
import { useCanopyAccess } from "./use-canopy-access";

/** Captioning, ordering, hiding and removing a property's photos. */
export function usePropertyPhotos(propertyId: number, photos: CanopyPhoto[]) {
  const queryClient = useQueryClient();
  const { can } = useCanopyAccess();
  const refresh = () => queryClient.invalidateQueries({ queryKey: canopyPropertyKey(propertyId) });

  const edit = useMutation({
    mutationFn: ({ id, ...changes }: { id: number; caption?: string; is_visible?: boolean }) => editCanopyPhoto(propertyId, id, changes),
    onSettled: refresh,
  });
  const order = useMutation({ mutationFn: (ids: number[]) => orderCanopyPhotos(propertyId, ids), onSettled: refresh });
  const remove = useMutation({ mutationFn: (id: number) => removeCanopyPhoto(propertyId, id), onSettled: refresh });

  const move = (index: number, by: -1 | 1) => {
    const ids = photos.map((photo) => photo.id);
    [ids[index], ids[index + by]] = [ids[index + by], ids[index]];
    order.mutate(ids);
  };

  return {
    canManage: can("properties.edit"),
    setCaption: (id: number, caption: string) => edit.mutate({ id, caption }),
    setVisible: (id: number, is_visible: boolean) => edit.mutate({ id, is_visible }),
    move,
    remove: (id: number) => remove.mutate(id),
    isBusy: edit.isPending || order.isPending || remove.isPending,
  };
}

/** Which photo is shown large, and moving between them. */
export function usePhotoViewer(count: number) {
  const [opened, setOpened] = useState<number | null>(null);
  const index = opened === null || !count ? null : Math.min(opened, count - 1);
  const step = (by: number) => index !== null && setOpened((index + by + count) % count);
  return { index, open: setOpened, close: () => setOpened(null), previous: () => step(-1), next: () => step(1) };
}
