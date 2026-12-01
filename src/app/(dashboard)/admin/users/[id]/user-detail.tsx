"use client";

import Link from "next/link";
import { useAuth } from "@/context/auth-session";
import { useAdminUser } from "@/hooks/admin/use-admin-user";
import { isPlatformAdmin } from "@/lib/admin-access";
import type { PlatformRole } from "@/types/admin";
import { AdminAuditLog } from "../../_components/admin-audit-log";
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

// Select items can't be empty, so "none" stands for no platform role.
const NO_ROLE = "none";
const PLATFORM_ROLE_OPTIONS = [
  { value: NO_ROLE, label: "None" },
  { value: "staff", label: "Staff" },
  { value: "admin", label: "Admin" },
];

export function UserDetail({ id }: { id: string }) {
  const { user: currentUser } = useAuth();
  const { user, isLoading, isError, form, save, isSaving } = useAdminUser(id);
  const { values, setField } = form;
  const isSelf = currentUser?.id === id;
  // Mirrors the API: staff can't change an admin's access.
  const canChangeAccess = !isSelf && (isPlatformAdmin(currentUser) || user?.platform_role !== "admin");

  return (
    <AdminDetailShell
      backHref="/admin/users"
      backLabel="All users"
      title={user?.email}
      subtitle={user && `Joined ${formatAdminDate(user.date_joined)} · Last login ${formatAdminDate(user.last_login)}`}
      badges={
        user && (
          <>
            {user.platform_role && <AdminTag>{user.platform_role}</AdminTag>}
            <AdminStatusBadge active={user.is_active} />
          </>
        )
      }
      aside={
        <AdminSection title="History">
          <AdminAuditLog entity="user" entityId={id} />
        </AdminSection>
      }
      isLoading={isLoading}
      isError={isError}
    >
      <AdminSection title="Account">
        <AdminFieldGrid>
          <AdminTextField
            id="first-name"
            label="First name"
            value={values.first_name}
            onChange={(value) => setField("first_name", value)}
          />
          <AdminTextField
            id="last-name"
            label="Last name"
            value={values.last_name}
            onChange={(value) => setField("last_name", value)}
          />
          <AdminSelectField
            id="platform-role"
            label="Platform role"
            value={values.platform_role ?? NO_ROLE}
            options={PLATFORM_ROLE_OPTIONS}
            onChange={(value) => setField("platform_role", value === NO_ROLE ? null : (value as PlatformRole))}
            disabled={!canChangeAccess || !isPlatformAdmin(currentUser)}
          />
          <AdminSwitchField
            id="is-active"
            label="Active"
            description={
              canChangeAccess ? "Inactive users can't sign in and are signed out." : "You can't change this user's access."
            }
            checked={values.is_active}
            onChange={(checked) => setField("is_active", checked)}
            disabled={!canChangeAccess}
          />
        </AdminFieldGrid>
        <AdminSaveBar isDirty={form.isDirty} isSaving={isSaving} onSave={save} onReset={form.reset} />
      </AdminSection>

      <AdminSection title={`Organizations (${user?.memberships.length ?? 0})`}>
        <AdminRowList isEmpty={!user?.memberships.length} empty="Not a member of any organization.">
          {user?.memberships.map((membership) => (
            <AdminRow key={membership.id}>
              <Link href={`/admin/organizations/${membership.organization.id}`} className="font-medium hover:underline">
                {membership.organization.name || "Untitled"}
              </Link>
              <div className="flex items-center gap-2">
                <AdminTag>{membership.role}</AdminTag>
                <AdminStatusBadge active={membership.is_active} />
              </div>
            </AdminRow>
          ))}
        </AdminRowList>
      </AdminSection>
    </AdminDetailShell>
  );
}
