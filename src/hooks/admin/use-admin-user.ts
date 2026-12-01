import { getAdminUser, updateAdminUser } from "@/services/api/admin";
import type { AdminUserPatch } from "@/types/admin";
import { useAdminForm } from "./use-admin-form";
import { useAdminRecord } from "./use-admin-record";

export function useAdminUser(id: string) {
  const { record, isLoading, isError, run, isSaving } = useAdminRecord(["admin", "users", id], () =>
    getAdminUser(id),
  );
  const form = useAdminForm(record);

  const save = () =>
    run(() => updateAdminUser(id, form.changes as AdminUserPatch), "User updated", form.reset);

  return { user: record, isLoading, isError, form, save, isSaving };
}
