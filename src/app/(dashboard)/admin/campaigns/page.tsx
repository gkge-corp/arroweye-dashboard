"use client";

import { Badge } from "@/components/ui/badge";
import { useAdminList } from "@/hooks/admin/use-admin-list";
import type { AdminCampaign } from "@/types/admin";
import { AdminFilterSelect, YES_NO_OPTIONS } from "../_components/admin-filter-select";
import { formatAdminDate } from "../_components/admin-format";
import { type AdminColumn, AdminListView } from "../_components/admin-list-view";
import { AdminStatusBadge } from "../_components/admin-status-badge";
import { CAMPAIGN_KIND_OPTIONS, CAMPAIGN_STATUS_OPTIONS } from "./campaign-options";

const COLUMNS: AdminColumn<AdminCampaign>[] = [
  {
    header: "Title",
    cell: (campaign) => (
      <div>
        <span className="font-medium">{campaign.title}</span>
        {campaign.artist_name && <p className="text-muted-foreground">{campaign.artist_name}</p>}
      </div>
    ),
  },
  { header: "Code", cell: (campaign) => campaign.code || "—" },
  { header: "Kind", cell: (campaign) => <Badge variant="outline">{campaign.kind}</Badge> },
  { header: "Status", cell: (campaign) => campaign.status },
  { header: "Owner", cell: (campaign) => campaign.owner_org.name || "—" },
  { header: "Agency", cell: (campaign) => campaign.agency_org?.name || "—" },
  {
    header: "State",
    cell: (campaign) =>
      campaign.archived ? (
        <Badge variant="outline">Archived</Badge>
      ) : (
        <AdminStatusBadge active={campaign.is_active} />
      ),
  },
  { header: "Created", cell: (campaign) => formatAdminDate(campaign.created) },
];

export default function AdminCampaignsPage() {
  const list = useAdminList("campaigns", { kind: "", status: "", archived: "" });

  return (
    <AdminListView
      searchPlaceholder="Search title, code, ISRC or artist"
      search={list.search}
      onSearchChange={list.setSearch}
      filters={
        <>
          <AdminFilterSelect
            label="Kinds"
            value={list.filters.kind}
            options={CAMPAIGN_KIND_OPTIONS}
            onChange={(value) => list.setFilter("kind", value)}
          />
          <AdminFilterSelect
            label="Statuses"
            value={list.filters.status}
            options={CAMPAIGN_STATUS_OPTIONS}
            onChange={(value) => list.setFilter("status", value)}
          />
          <AdminFilterSelect
            label="Archived"
            value={list.filters.archived}
            options={YES_NO_OPTIONS}
            onChange={(value) => list.setFilter("archived", value)}
          />
        </>
      }
      columns={COLUMNS}
      data={list.data}
      isLoading={list.isLoading}
      isFetching={list.isFetching}
      rowKey={(campaign) => campaign.id}
      rowHref={(campaign) => `/admin/campaigns/${campaign.id}`}
      onPageChange={list.setPage}
    />
  );
}
