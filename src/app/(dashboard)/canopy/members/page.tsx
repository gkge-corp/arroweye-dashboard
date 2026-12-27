import { RequirePermission } from "../_components/require-permission";
import { MembersPanel } from "./_components/members-panel";

export default function CanopyMembersPage() {
  return (
    <RequirePermission permission="members.manage">
      <MembersPanel />
    </RequirePermission>
  );
}
