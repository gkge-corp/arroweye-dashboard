import React, { useState } from "react";
import { format, parseISO } from "date-fns";
import { toast } from "react-toastify";
import { AddStaff, campaignStaffAction } from "@/services";
import { sendCampaignWelcomeEmail } from "@/services/api/campaign-emails";
import { fromAccessLevel, type AccessLevel } from "@/lib/org-role";
import {
  AddCampaignUserErrors,
  AddCampaignUserFormData,
  CampaignDetailUser,
} from "@/types/campaign-detail";

const emptyAddUserErrors: AddCampaignUserErrors = {
  email: "",
  business_id: "",
  role: "",
  fullname: "",
};

interface UseCampaignMemberActionsProps {
  id?: string;
  content: any;
  refreshContent: () => void;
}

export function useCampaignMemberActions({
  id,
  content,
  refreshContent,
}: UseCampaignMemberActionsProps) {
  const [visible, setVisible] = useState(false);
  const [selectedUser, setSelectedUser] = useState<CampaignDetailUser | null>(
    null,
  );
  const [accessDraft, setAccessDraft] = useState<AccessLevel | null>(null);
  const [isSavingAccess, setIsSavingAccess] = useState(false);
  const [deleteModal, setDeleteModal] = useState(false);
  const [isAddUserLoading, setIsAddUserLoading] = useState(false);
  const [isResendingInvite, setIsResendingInvite] = useState(false);
  const [addUserFormData, setAddUserFormData] =
    useState<AddCampaignUserFormData>({
      email: "",
      business_id: "",
      role: "",
      receives_reports: false,
      fullname: "",
      project_id: id,
    });
  const [addUserErrors, setAddUserErrors] =
    useState<AddCampaignUserErrors>(emptyAddUserErrors);

  const resetAddUserForm = () => {
    setAddUserFormData({
      email: "",
      business_id: "",
      role: "",
      receives_reports: false,
      fullname: "",
      project_id: id,
    });
  };

  const sendWelcomeEmail = async (recipient: string) => {
    if (!id || !recipient) return;

    try {
      const result = await sendCampaignWelcomeEmail(id, recipient);
      if (result.success) return;
      console.error("Welcome email failed:", result.message);
    } catch (error) {
      console.error("Welcome email failed:", error);
    }
    toast.warning("Member added, but the welcome email could not be sent.");
  };

  const resendInvite = async () => {
    if (!id || !selectedUser?.staff_email) return;

    setIsResendingInvite(true);
    try {
      const result = await sendCampaignWelcomeEmail(
        id,
        selectedUser.staff_email,
      );
      if (result.success) {
        toast.success("Invite resent.");
      } else {
        console.error("Resend invite failed:", result.message);
        toast.error(result.message);
      }
    } catch (error) {
      console.error("Resend invite failed:", error);
      toast.error("The invite could not be resent.");
    } finally {
      setIsResendingInvite(false);
    }
  };

  const handleAddUserInputChange = (
    event: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const { name, value } = event.target;
    setAddUserFormData((prevData) => ({
      ...prevData,
      [name]: value,
    }));
  };

  const handleAddUserRoleChange = (value: string) => {
    setAddUserFormData((prevData) => ({
      ...prevData,
      role: value,
    }));
  };

  const handleReceivesReportsChange = (checked: boolean) => {
    setAddUserFormData((prevData) => ({
      ...prevData,
      receives_reports: checked,
    }));
  };


  const handleAddUserSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    setIsAddUserLoading(true);

    const newAddUserErrors = { ...emptyAddUserErrors };

    if (
      !addUserFormData.email ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(addUserFormData.email)
    ) {
      newAddUserErrors.email = "Please enter a valid email address.";
    }
    if (!addUserFormData.role) {
      newAddUserErrors.role = "Role is required.";
    }

    const hasErrors = Object.values(newAddUserErrors).some(Boolean);
    setAddUserErrors(newAddUserErrors);

    if (hasErrors || !id) {
      setIsAddUserLoading(false);
      return;
    }

    const payload = {
      ...addUserFormData,
      business_id: Number(content?.subvendor?.id),
      project_id: Number(id),
    };

    // One invite covers everyone: the API finds or creates the person, gives them a seat in
    // the campaign's label if they don't have one, and adds them to this campaign. The name
    // is optional (the API falls back to the email), and its errors are already toasted.
    AddStaff(payload)
      .then(() => {
        void sendWelcomeEmail(payload.email);
        setVisible(false);
        resetAddUserForm();
        refreshContent();
      })
      .catch((error) => {
        console.error("Adding campaign member failed:", error);
      })
      .finally(() => {
        setIsAddUserLoading(false);
      });
  };

  const handleCampaignActionRemove = () => {
    if (!id) return;

    const payload = {
      action: "remove" as const,
      user_id: selectedUser?.id,
    };

    campaignStaffAction(Number(id), payload)
      .then(() => {
        refreshContent();
        setDeleteModal(false);
        setSelectedUser(null);
        toast.success("User removed successfully!");
      })
      .catch((error) => console.log(error));
  };

  const cancelAccessChange = () => setAccessDraft(null);

  const saveAccess = () => {
    if (!id || !selectedUser || !accessDraft) return;

    const access = fromAccessLevel(accessDraft);
    setIsSavingAccess(true);
    campaignStaffAction(Number(id), {
      action: "update",
      user_id: selectedUser.id,
      ...access,
    })
      .then((result) => {
        // campaignStaffAction returns null on failure; the API error is already toasted.
        if (!result) return;
        setSelectedUser({ ...selectedUser, ...access });
        setAccessDraft(null);
        refreshContent();
        toast.success("Access updated.");
      })
      .finally(() => setIsSavingAccess(false));
  };

  const closeMemberInfo = () => {
    setSelectedUser(null);
    setAccessDraft(null);
  };

  const handleUserClick = (user: any) => {
    const mappedUser: CampaignDetailUser = {
      id: user.id,
      initials: user.user_profile.fullname?.slice(0, 2).toUpperCase() || "",
      fullname: user.user_profile.fullname || "",
      staff_email: user.user_profile.staff_email || "",
      role: user.user_profile.role ?? null,
      receives_reports: Boolean(user.user_profile.receives_reports),
      last_login: user.last_login
        ? format(parseISO(user.last_login), "dd MMMM yyyy")
        : "",
      member_since: user.created
        ? format(parseISO(user.created), "dd MMMM yyyy")
        : "",
    };
    setSelectedUser(mappedUser);
    setAccessDraft(null);
  };

  const handleStaffSelect = (staff: any) => {
    setAddUserFormData((prevData) => ({
      ...prevData,
      fullname: staff.fullname,
      // Owner can't be assigned, so an owner is picked as a manager.
      role: staff.role === "member" ? "member" : "manager",
      receives_reports: Boolean(staff.receives_reports),
    }));
  };

  return {
    visible,
    setVisible,
    selectedUser,
    setSelectedUser,
    accessDraft,
    setAccessDraft,
    isSavingAccess,
    saveAccess,
    cancelAccessChange,
    closeMemberInfo,
    deleteModal,
    setDeleteModal,
    isAddUserLoading,
    isResendingInvite,
    resendInvite,
    addUserFormData,
    addUserErrors,
    handleAddUserInputChange,
    handleAddUserRoleChange,
    handleReceivesReportsChange,
    handleAddUserSubmit,
    handleCampaignActionRemove,
    handleUserClick,
    handleStaffSelect,
  };
}
