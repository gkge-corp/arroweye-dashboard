"use client";

import { Badge } from "@/components/ui/badge";
import { useAdminList } from "@/hooks/admin/use-admin-list";
import type { AdminOrganization } from "@/types/admin";
import { ACTIVE_OPTIONS, AdminFilterSelect, YES_NO_OPTIONS } from "../_components/admin-filter-select";
import { formatAdminDate } from "../_components/admin-format";
import { type AdminColumn, AdminListView } from "../_components/admin-list-view";
import { AdminStatusBadge } from "../_components/admin-status-badge";
import { ORGANIZATION_KIND_OPTIONS } from "./organization-options";

const COLUMNS: AdminColumn<AdminOrganization>[] = [
  { header: "Name", cell: (org) => <span className="font-medium">{org.name || "Untitled"}</span> },
  { header: "Kind", cell: (org) => <Badge variant="outline">{org.kind}</Badge> },
  { header: "Members", cell: (org) => `${org.member_count} / ${org.seat_limit}`, className: "tabular-nums" },
  {
    header: "Verified",
    cell: (org) => <AdminStatusBadge active={org.verified} activeLabel="Verified" inactiveLabel="Unverified" />,
  },
  { header: "Status", cell: (org) => <AdminStatusBadge active={org.is_active} /> },
  { header: "Created", cell: (org) => formatAdminDate(org.created) },
];

export default function AdminOrganizationsPage() {
  const list = useAdminList("organizations", { kind: "", is_active: "", verified: "" });

  return (
    <AdminListView
      searchPlaceholder="Search by name"
      search={list.search}
      onSearchChange={list.setSearch}
      filters={
        <>
          <AdminFilterSelect
            label="Kinds"
            value={list.filters.kind}
            options={ORGANIZATION_KIND_OPTIONS}
            onChange={(value) => list.setFilter("kind", value)}
          />
          <AdminFilterSelect
            label="Statuses"
            value={list.filters.is_active}
            options={ACTIVE_OPTIONS}
            onChange={(value) => list.setFilter("is_active", value)}
          />
          <AdminFilterSelect
            label="Verification"
            value={list.filters.verified}
            options={YES_NO_OPTIONS}
            onChange={(value) => list.setFilter("verified", value)}
          />
        </>
      }
      columns={COLUMNS}
      data={list.data}
      isLoading={list.isLoading}
      isFetching={list.isFetching}
      rowKey={(org) => org.id}
      rowHref={(org) => `/admin/organizations/${org.id}`}
      onPageChange={list.setPage}
    />
  );
}
