"use client";

import Link from "next/link";
import { Switch } from "@/components/ui/switch";
import { useAdminOrganization } from "@/hooks/admin/use-admin-organization";
import type { AdminOrganizationMember, MemberRole, OrganizationKind } from "@/types/admin";
import { AdminAuditLog } from "../../_components/admin-audit-log";
import { AdminNativeSelect } from "../../_components/admin-filter-select";
import {
  AdminDetailShell,
  AdminFieldGrid,
  AdminSaveBar,
  AdminSection,
  AdminSelectField,
  AdminSwitchField,
  AdminTextField,
} from "../../_components/admin-fields";
import { formatAdminDate } from "../../_components/admin-format";
import { MEMBER_ROLE_OPTIONS, ORGANIZATION_KIND_OPTIONS } from "../organization-options";

function MemberRow({
  member,
  disabled,
  onChange,
}: {
  member: AdminOrganizationMember;
  disabled: boolean;
  onChange: (patch: Partial<Pick<AdminOrganizationMember, "role" | "is_active" | "receives_reports">>) => void;
}) {
  return (
    <tr className="border-b border-border last:border-0">
      <td className="py-2.5 pr-3">
        <Link href={`/admin/users/${member.user.id}`} className="font-medium hover:underline">
          {member.display_name || member.user.email}
        </Link>
        <p className="text-xs text-muted-foreground">{member.user.email}</p>
      </td>
      <td className="py-2.5 pr-3">
        <AdminNativeSelect
          aria-label={`Role for ${member.user.email}`}
          value={member.role}
          options={MEMBER_ROLE_OPTIONS}
          onChange={(role) => onChange({ role: role as MemberRole })}
          disabled={disabled}
          className="h-8 rounded-lg text-xs"
          containerClassName="w-32"
        />
      </td>
      <td className="py-2.5 pr-3">
        <Switch
          aria-label={`Reports for ${member.user.email}`}
          checked={member.receives_reports}
          onCheckedChange={(checked) => onChange({ receives_reports: checked })}
          disabled={disabled}
        />
      </td>
      <td className="py-2.5">
        <Switch
          aria-label={`Active membership for ${member.user.email}`}
          checked={member.is_active}
          onCheckedChange={(checked) => onChange({ is_active: checked })}
          disabled={disabled}
        />
      </td>
    </tr>
  );
}

export function OrganizationDetail({ id }: { id: number }) {
  const { organization, isLoading, isError, form, save, updateMember, isSaving } = useAdminOrganization(id);
  const { values, setField } = form;

  return (
    <AdminDetailShell
      backHref="/admin/organizations"
      backLabel="All organizations"
      title={organization?.name || "Untitled organization"}
      subtitle={organization && `Created ${formatAdminDate(organization.created)} · ${organization.phone || "No phone"}`}
      isLoading={isLoading}
      isError={isError}
    >
      <AdminSection title="Details">
        <AdminFieldGrid>
          <AdminTextField id="name" label="Name" value={values.name} onChange={(value) => setField("name", value)} />
          <AdminSelectField
            id="kind"
            label="Kind"
            value={values.kind}
            options={ORGANIZATION_KIND_OPTIONS}
            onChange={(value) => setField("kind", value as OrganizationKind)}
          />
          <AdminTextField
            id="seat-limit"
            label="Seat limit"
            type="number"
            value={values.seat_limit}
            onChange={(value) => setField("seat_limit", Number(value))}
          />
          <div />
          <AdminSwitchField
            id="verified"
            label="Verified"
            checked={values.verified}
            onChange={(checked) => setField("verified", checked)}
          />
          <AdminSwitchField
            id="onboarded"
            label="Onboarded"
            checked={values.onboarded}
            onChange={(checked) => setField("onboarded", checked)}
          />
          <AdminSwitchField
            id="is-active"
            label="Active"
            description="Inactive organizations lose access to their campaigns."
            checked={values.is_active}
            onChange={(checked) => setField("is_active", checked)}
          />
        </AdminFieldGrid>
        <AdminSaveBar isDirty={form.isDirty} isSaving={isSaving} onSave={save} onReset={form.reset} />
      </AdminSection>

      <AdminSection title={`Members (${organization?.members.length ?? 0})`}>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="text-left text-xs text-muted-foreground">
              <tr className="border-b border-border">
                <th className="pb-2 font-medium">Member</th>
                <th className="pb-2 font-medium">Role</th>
                <th className="pb-2 font-medium">Reports</th>
                <th className="pb-2 font-medium">Active</th>
              </tr>
            </thead>
            <tbody>
              {organization?.members.map((member) => (
                <MemberRow
                  key={member.id}
                  member={member}
                  disabled={isSaving}
                  onChange={(patch) => updateMember(member.id, patch)}
                />
              ))}
            </tbody>
          </table>
        </div>
      </AdminSection>

      <AdminSection title="History">
        <AdminAuditLog entity="organization" entityId={id} />
      </AdminSection>
    </AdminDetailShell>
  );
}
