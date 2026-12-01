import {
  getAdminOrganization,
  updateAdminOrganization,
  updateAdminOrganizationMember,
} from "@/services/api/admin";
import type { AdminMemberPatch, AdminOrganizationPatch } from "@/types/admin";
import { useAdminForm } from "./use-admin-form";
import { useAdminRecord } from "./use-admin-record";

export function useAdminOrganization(id: number) {
  const { record, isLoading, isError, run, isSaving } = useAdminRecord(
    ["admin", "organizations", id],
    () => getAdminOrganization(id),
  );
  const form = useAdminForm(record);

  const save = () =>
    run(
      () => updateAdminOrganization(id, form.changes as AdminOrganizationPatch),
      "Organization updated",
      form.reset,
    );

  const updateMember = (memberId: number, patch: AdminMemberPatch) =>
    run(() => updateAdminOrganizationMember(id, memberId, patch), "Member updated");

  return { organization: record, isLoading, isError, form, save, updateMember, isSaving };
}
