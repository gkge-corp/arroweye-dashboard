import { AdminAuditLog } from "../_components/admin-audit-log";
import { AdminSection } from "../_components/admin-fields";

export default function AdminAuditLogPage() {
  return (
    <AdminSection title="All admin changes">
      <AdminAuditLog />
    </AdminSection>
  );
}
