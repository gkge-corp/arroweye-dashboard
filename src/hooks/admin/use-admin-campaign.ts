import {
  addAdminCampaignMember,
  getAdminCampaign,
  removeAdminCampaignMember,
  updateAdminCampaign,
} from "@/services/api/admin";
import type { AdminCampaignPatch } from "@/types/admin";
import { useAdminForm } from "./use-admin-form";
import { useAdminRecord } from "./use-admin-record";

export function useAdminCampaign(id: number) {
  const { record, isLoading, isError, run, isSaving } = useAdminRecord(
    ["admin", "campaigns", id],
    () => getAdminCampaign(id),
  );
  const form = useAdminForm(record);

  const save = () =>
    run(() => updateAdminCampaign(id, form.changes as AdminCampaignPatch), "Campaign updated", form.reset);

  const addMember = (email: string, onDone: () => void) =>
    run(() => addAdminCampaignMember(id, email), "Member added", onDone);

  const removeMember = (userId: string) =>
    run(() => removeAdminCampaignMember(id, userId), "Member removed");

  return { campaign: record, isLoading, isError, form, save, addMember, removeMember, isSaving };
}
