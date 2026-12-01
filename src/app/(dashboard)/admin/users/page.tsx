"use client";

import { Badge } from "@/components/ui/badge";
import { useAdminList } from "@/hooks/admin/use-admin-list";
import type { AdminUser } from "@/types/admin";
import { ACTIVE_OPTIONS, AdminFilterSelect } from "../_components/admin-filter-select";
import { formatAdminDate } from "../_components/admin-format";
import { type AdminColumn, AdminListView } from "../_components/admin-list-view";
import { AdminStatusBadge } from "../_components/admin-status-badge";

const ROLE_FILTER_OPTIONS = [
  { value: "admin", label: "Admin" },
  { value: "staff", label: "Staff" },
  { value: "none", label: "No platform role" },
];

const fullName = (user: AdminUser) => `${user.first_name} ${user.last_name}`.trim() || "—";

const COLUMNS: AdminColumn<AdminUser>[] = [
  { header: "Email", cell: (user) => <span className="font-medium">{user.email}</span> },
  { header: "Name", cell: fullName },
  {
    header: "Platform role",
    cell: (user) => (user.platform_role ? <Badge variant="outline">{user.platform_role}</Badge> : "—"),
  },
  { header: "Status", cell: (user) => <AdminStatusBadge active={user.is_active} /> },
  { header: "Joined", cell: (user) => formatAdminDate(user.date_joined) },
  { header: "Last login", cell: (user) => formatAdminDate(user.last_login) },
];

export default function AdminUsersPage() {
  const list = useAdminList("users", { is_active: "", platform_role: "" });

  return (
    <AdminListView
      searchPlaceholder="Search by email or name"
      search={list.search}
      onSearchChange={list.setSearch}
      filters={
        <>
          <AdminFilterSelect
            label="Statuses"
            value={list.filters.is_active}
            options={ACTIVE_OPTIONS}
            onChange={(value) => list.setFilter("is_active", value)}
          />
          <AdminFilterSelect
            label="Roles"
            value={list.filters.platform_role}
            options={ROLE_FILTER_OPTIONS}
            onChange={(value) => list.setFilter("platform_role", value)}
          />
        </>
      }
      columns={COLUMNS}
      data={list.data}
      isLoading={list.isLoading}
      isFetching={list.isFetching}
      rowKey={(user) => user.id}
      rowHref={(user) => `/admin/users/${user.id}`}
      onPageChange={list.setPage}
    />
  );
}
