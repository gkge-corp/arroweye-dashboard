import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { createAdminArtist, getAdminArtist, updateAdminArtist } from "@/services/api/admin";
import type { AdminArtist, AdminArtistInput } from "@/types/admin";
import { useAdminForm } from "./use-admin-form";
import { useAdminRecord } from "./use-admin-record";

export function useAdminArtist(id: number) {
  const { record, isLoading, isError, run, isSaving } = useAdminRecord(["admin", "artists", id], () =>
    getAdminArtist(id),
  );
  const form = useAdminForm(record);

  const save = () =>
    run(
      () => updateAdminArtist(id, form.changes as Partial<AdminArtistInput>),
      "Artist updated",
      form.reset,
    );

  return { artist: record, isLoading, isError, form, save, isSaving };
}

export function useCreateAdminArtist(onCreated: (artist: AdminArtist) => void) {
  const queryClient = useQueryClient();
  const mutation = useMutation({
    mutationFn: createAdminArtist,
    onSuccess: (artist) => {
      queryClient.invalidateQueries({ queryKey: ["admin"] });
      toast.success("Artist created");
      onCreated(artist);
    },
  });
  return { create: mutation.mutate, isCreating: mutation.isPending };
}
