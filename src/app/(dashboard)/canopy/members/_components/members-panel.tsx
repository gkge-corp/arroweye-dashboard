"use client";

import { useCanopyMembers } from "@/hooks/canopy/use-canopy-members";
import { MembersSkeleton } from "../../_components/canopy-skeletons";
import { AddMemberForm } from "./add-member-form";
import { MemberRow } from "./member-row";

export function MembersPanel() {
  const { members, isLoading, isError, isBusy, add, isAdding, changeRole, remove } = useCanopyMembers();

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-[16px] font-semibold">Members</h2>
        <p className="text-[13px] text-zinc-500">Only people added here can open Canopy. What they see and change depends on their role.</p>
      </div>
      <AddMemberForm onAdd={add} isAdding={isAdding} />
      {isLoading && <MembersSkeleton />}
      {isError && <p className="text-[14px] text-zinc-500">Members could not be loaded. Refresh to try again.</p>}
      <ul className="divide-y divide-zinc-100 dark:divide-zinc-800">
        {members.map((member) => (
          <MemberRow
            key={member.user_id}
            member={member}
            isBusy={isBusy}
            onChangeRole={(role) => changeRole(member.user_id, role)}
            onRemove={() => remove(member.user_id)}
          />
        ))}
      </ul>
    </div>
  );
}
