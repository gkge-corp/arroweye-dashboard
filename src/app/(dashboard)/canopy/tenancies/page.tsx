import { RequirePermission } from "../_components/require-permission";
import { TenanciesPanel } from "../_components/tenancies/tenancies-panel";

export default function CanopyTenanciesPage() {
  return (
    <RequirePermission permission="tenancies.view">
      <TenanciesPanel />
    </RequirePermission>
  );
}
