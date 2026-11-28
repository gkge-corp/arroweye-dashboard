import React, { useState } from "react";
import { format, parseISO } from "date-fns";
import { toast } from "react-toastify";
import { AddStaff, campaignStaffAction } from "@/services";
import { sendCampaignWelcomeEmail } from "@/services/api/campaign-emails";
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
  const [adjustmentModalVisible, setAdjustmentModalVisible] = useState(false);
  const [deleteModal, setDeleteModal] = useState(false);
  const [isAddUserLoading, setIsAddUserLoading] = useState(false);
  const [isResendingInvite, setIsResendingInvite] = useState(false);
  const [addUserFormData, setAddUserFormData] =
    useState<AddCampaignUserFormData>({
      email: "",
      business_id: "",
      role: "",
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

  const handleAddUserRoleChange = (value: string | number) => {
    setAddUserFormData((prevData) => ({
      ...prevData,
      role: value,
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
      role: String(addUserFormData.role),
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

  const handleCampaignActionUpdate = () => {
    if (!id) return;

    const payload = {
      action: "update" as const,
      user_id: selectedUser?.id,
      role: addUserFormData.role,
    };

    campaignStaffAction(Number(id), payload)
      .then(() => {
        refreshContent();
        setAdjustmentModalVisible(false);
        setSelectedUser(null);
        toast.success("User role updated successfully!");
        resetAddUserForm();
      })
      .catch((error) => console.log(error));
  };

  const handleUserClick = (user: any) => {
    const mappedUser: CampaignDetailUser = {
      id: user.id,
      initials: user.user_profile.fullname?.slice(0, 2).toUpperCase() || "",
      fullname: user.user_profile.fullname || "",
      staff_email: user.user_profile.staff_email || "",
      role: user.user_profile.role || "",
      last_login: user.last_login
        ? format(parseISO(user.last_login), "dd MMMM yyyy")
        : "",
      member_since: user.created
        ? format(parseISO(user.created), "dd MMMM yyyy")
        : "",
    };
    setSelectedUser(mappedUser);
  };

  const handleStaffSelect = (staff: any) => {
    setAddUserFormData((prevData) => ({
      ...prevData,
      fullname: staff.fullname,
      role: staff.role,
    }));
  };

  return {
    visible,
    setVisible,
    selectedUser,
    setSelectedUser,
    adjustmentModalVisible,
    setAdjustmentModalVisible,
    deleteModal,
    setDeleteModal,
    isAddUserLoading,
    isResendingInvite,
    resendInvite,
    addUserFormData,
    addUserErrors,
    handleAddUserInputChange,
    handleAddUserRoleChange,
    handleAddUserSubmit,
    handleCampaignActionRemove,
    handleCampaignActionUpdate,
    handleUserClick,
    handleStaffSelect,
  };
}
