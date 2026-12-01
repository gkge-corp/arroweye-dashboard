import { useMutation, useQuery, useQueryClient, type QueryKey } from "@tanstack/react-query";
import { toast } from "sonner";

/**
 * Loads one admin record and returns a `run` helper for its writes. Each write's response
 * replaces the cached record, and admin lists and the audit log refetch.
 */
export function useAdminRecord<T>(queryKey: QueryKey, load: () => Promise<T>) {
  const queryClient = useQueryClient();
  const query = useQuery({ queryKey, queryFn: load });

  // Errors are toasted by apiRequest, so only success is announced here.
  const mutation = useMutation({
    mutationFn: ({ write }: { write: () => Promise<T>; message: string }) => write(),
    onSuccess: (data, { message }) => {
      queryClient.setQueryData(queryKey, data);
      queryClient.invalidateQueries({
        queryKey: ["admin"],
        predicate: (q) => JSON.stringify(q.queryKey) !== JSON.stringify(queryKey),
      });
      toast.success(message);
    },
  });

  const run = (write: () => Promise<T>, message: string, onDone?: () => void) =>
    mutation.mutate({ write, message }, { onSuccess: () => onDone?.() });

  return {
    record: query.data,
    isLoading: query.isLoading,
    isError: query.isError,
    run,
    isSaving: mutation.isPending,
  };
}
