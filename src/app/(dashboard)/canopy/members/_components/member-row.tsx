import { ConfirmDialog } from "@/app/(dashboard)/chaser/_components/confirm-dialog";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import type { CanopyMembersState } from "@/hooks/canopy/use-canopy-members";
import type { CanopyRole } from "@/types/canopy";
import { RoleSelect } from "./role-select";

interface MemberRowProps {
  member: CanopyMembersState["members"][number];
  isBusy: boolean;
  onChangeRole: (role: CanopyRole) => void;
  onRemove: () => void;
}

function memberNote({ savingRole, isRemoving, isOnlyAdmin, name, email }: MemberRowProps["member"]) {
  if (savingRole) return "Saving role…";
  if (isRemoving) return "Removing…";
  // People who haven't set a name go by their email, which is already on the line above.
  const shownEmail = name === email ? null : email;
  return [shownEmail, isOnlyAdmin && "The only admin, so this role stays"].filter(Boolean).join(" · ");
}

export function MemberRow({ member, isBusy, onChangeRole, onRemove }: MemberRowProps) {
  const isLocked = isBusy || member.isOnlyAdmin;

  return (
    <li className="grid gap-3 py-3 sm:grid-cols-[1fr_200px_auto] sm:items-center">
      <div className="flex min-w-0 items-center gap-3">
        <Avatar>
          <AvatarFallback className="text-[13px] font-medium uppercase">{member.name.charAt(0)}</AvatarFallback>
        </Avatar>
        <div className="min-w-0">
          <p className="truncate text-[14px] font-medium">
            {member.name}
            {member.is_you && <span className="ml-1.5 font-normal text-zinc-500">(you)</span>}
          </p>
          <p className="truncate text-[13px] text-zinc-500">{memberNote(member)}</p>
        </div>
      </div>
      <RoleSelect label={`Role for ${member.email}`} value={member.savingRole ?? member.role} onChange={onChangeRole} disabled={isLocked} />
      <ConfirmDialog
        title="Remove Canopy access?"
        description={`${member.email} will no longer see any Canopy properties, tenants or reports.`}
        confirmLabel="Remove"
        isDestructive
        onConfirm={onRemove}
      >
        <Button variant="ghost" size="lg" className="justify-self-start" disabled={isLocked}>
          Remove
        </Button>
      </ConfirmDialog>
    </li>
  );
}
