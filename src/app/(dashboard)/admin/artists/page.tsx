"use client";

import { useAdminList } from "@/hooks/admin/use-admin-list";
import type { AdminArtist } from "@/types/admin";
import { AdminFilterSelect, YES_NO_OPTIONS } from "../_components/admin-filter-select";
import { formatAdminDate } from "../_components/admin-format";
import { type AdminColumn, AdminListView } from "../_components/admin-list-view";
import { AdminStatusBadge } from "../_components/admin-status-badge";
import { CreateArtistDialog } from "./create-artist-dialog";

const COLUMNS: AdminColumn<AdminArtist>[] = [
  { header: "Name", cell: (artist) => <span className="font-medium">{artist.name}</span> },
  { header: "Slug", cell: (artist) => artist.slug },
  { header: "Countries", cell: (artist) => artist.countries.join(", ") || "—" },
  {
    header: "Verified",
    cell: (artist) => (
      <AdminStatusBadge active={artist.verified} activeLabel="Verified" inactiveLabel="Unverified" />
    ),
  },
  { header: "Songstats", cell: (artist) => (artist.songstats_artist_id ? "Linked" : "—") },
  { header: "Updated", cell: (artist) => formatAdminDate(artist.updated_at) },
];

export default function AdminArtistsPage() {
  const list = useAdminList("artists", { verified: "" });

  return (
    <AdminListView
      searchPlaceholder="Search by name or slug"
      search={list.search}
      onSearchChange={list.setSearch}
      filters={
        <AdminFilterSelect
          label="Verification"
          value={list.filters.verified}
          options={YES_NO_OPTIONS}
          onChange={(value) => list.setFilter("verified", value)}
        />
      }
      actions={<CreateArtistDialog />}
      columns={COLUMNS}
      data={list.data}
      isLoading={list.isLoading}
      isFetching={list.isFetching}
      rowKey={(artist) => artist.id}
      rowHref={(artist) => `/admin/artists/${artist.id}`}
      onPageChange={list.setPage}
    />
  );
}
