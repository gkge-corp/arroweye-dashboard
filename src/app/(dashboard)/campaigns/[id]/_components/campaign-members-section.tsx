"use client";

import type { AppUser } from "@/types/api";
import { canManageCampaigns } from "@/lib/org-role";
import { useCampaignMemberActions } from "@/hooks/use-campaign-member-actions";
import { CampaignMembersList } from "./campaign-members-list";
import {
  AddMemberDialog,
  ConfirmActionDialog,
  MemberInfoDialog,
} from "./campaign-member-dialogs";

interface CampaignMembersSectionProps {
  id: string;
  content: any;
  refreshContent: () => void;
  members: AppUser[] | null;
  staffSuggestions: any[];
  userLoggedInProfile: any;
}

export function CampaignMembersSection({
  id,
  content,
  refreshContent,
  members,
  staffSuggestions,
  userLoggedInProfile,
}: CampaignMembersSectionProps) {
  const {
    visible,
    setVisible,
    selectedUser,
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
  } = useCampaignMemberActions({ id, content, refreshContent });

  return (
    <>
      <CampaignMembersList
        members={members}
        canAddMember={canManageCampaigns(userLoggedInProfile)}
        onAddMemberClick={() => setVisible(true)}
        onUserClick={handleUserClick}
      />

      <AddMemberDialog
        open={visible}
        staffSuggestions={staffSuggestions}
        formData={addUserFormData}
        errors={addUserErrors}
        isLoading={isAddUserLoading}
        onOpenChange={setVisible}
        onSubmit={handleAddUserSubmit}
        onEmailChange={handleAddUserInputChange}
        onNameChange={handleAddUserInputChange}
        onRoleChange={handleAddUserRoleChange}
        onReceivesReportsChange={handleReceivesReportsChange}
        onStaffSelect={handleStaffSelect}
      />

      <MemberInfoDialog
        selectedUser={selectedUser}
        userLoggedInProfile={userLoggedInProfile}
        onOpenChange={(open) => {
          if (!open) closeMemberInfo();
        }}
        onRemoveClick={() => setDeleteModal(true)}
        accessDraft={accessDraft}
        isSavingAccess={isSavingAccess}
        onAccessChange={setAccessDraft}
        onAccessCancel={cancelAccessChange}
        onAccessSave={saveAccess}
        onResendInviteClick={resendInvite}
        isResendingInvite={isResendingInvite}
      />

      <ConfirmActionDialog
        open={deleteModal}
        title="Remove member"
        description="Are you sure you want to remove this profile from this project?"
        confirmLabel="OK"
        cancelLabel="Cancel"
        onOpenChange={setDeleteModal}
        onConfirm={handleCampaignActionRemove}
      />
    </>
  );
}
