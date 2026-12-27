import { RequirePermission } from "../_components/require-permission";
import { RegisterPanel } from "./_components/register-panel";

export default function CanopyRegisterPage() {
  return (
    <RequirePermission permission="register.manage">
      <RegisterPanel />
    </RequirePermission>
  );
}
