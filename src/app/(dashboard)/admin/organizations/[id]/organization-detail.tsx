"use client";

import Link from "next/link";
import { Switch } from "@/components/ui/switch";
import { useAdminOrganization } from "@/hooks/admin/use-admin-organization";
import type { AdminOrganizationMember, MemberRole, OrganizationKind } from "@/types/admin";
import { AdminAuditLog } from "../../_components/admin-audit-log";
import { AdminSelect } from "../../_components/admin-filter-select";
import {
  AdminDetailShell,
  AdminFieldGrid,
  AdminRow,
  AdminRowList,
  AdminSaveBar,
  AdminSection,
  AdminSelectField,
  AdminSwitchField,
  AdminTextField,
} from "../../_components/admin-fields";
import { formatAdminDate } from "../../_components/admin-format";
import { AdminStatusBadge, AdminTag } from "../../_components/admin-status-badge";
import { MEMBER_ROLE_OPTIONS, ORGANIZATION_KIND_OPTIONS } from "../organization-options";

type MemberPatch = Partial<Pick<AdminOrganizationMember, "role" | "is_active" | "receives_reports">>;

function MemberRow({
  member,
  disabled,
  onChange,
}: {
  member: AdminOrganizationMember;
  disabled: boolean;
  onChange: (patch: MemberPatch) => void;
}) {
  return (
    <AdminRow>
      <div className="min-w-0">
        <Link href={`/admin/users/${member.user.id}`} className="font-medium hover:underline">
          {member.display_name || member.user.email}
        </Link>
        <p className="truncate text-xs text-muted-foreground">{member.user.email}</p>
      </div>
      <div className="flex items-center gap-4">
        <AdminSelect
          aria-label={`Role for ${member.user.email}`}
          value={member.role}
          options={MEMBER_ROLE_OPTIONS}
          onChange={(role) => onChange({ role: role as MemberRole })}
          disabled={disabled}
          className="h-8 w-28 rounded-full text-xs"
        />
        <label className="flex items-center gap-2 text-xs text-muted-foreground">
          Reports
          <Switch
            checked={member.receives_reports}
            onCheckedChange={(checked) => onChange({ receives_reports: checked })}
            disabled={disabled}
          />
        </label>
        <label className="flex items-center gap-2 text-xs text-muted-foreground">
          Active
          <Switch
            checked={member.is_active}
            onCheckedChange={(checked) => onChange({ is_active: checked })}
            disabled={disabled}
          />
        </label>
      </div>
    </AdminRow>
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
      badges={
        organization && (
          <>
            <AdminTag>{organization.kind}</AdminTag>
            <AdminStatusBadge active={organization.verified} activeLabel="Verified" inactiveLabel="Unverified" />
            <AdminStatusBadge active={organization.is_active} />
          </>
        )
      }
      aside={
        <AdminSection title="History">
          <AdminAuditLog entity="organization" entityId={id} />
        </AdminSection>
      }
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
        <AdminRowList isEmpty={!organization?.members.length} empty="No members yet.">
          {organization?.members.map((member) => (
            <MemberRow
              key={member.id}
              member={member}
              disabled={isSaving}
              onChange={(patch) => updateMember(member.id, patch)}
            />
          ))}
        </AdminRowList>
      </AdminSection>
    </AdminDetailShell>
  );
}
