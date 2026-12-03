"use client";

import { useState } from "react";
import Link from "next/link";
import { useAdminArtist } from "@/hooks/admin/use-admin-artist";
import { AdminAuditLog } from "../../_components/admin-audit-log";
import {
  AdminDetailShell,
  AdminFieldGrid,
  AdminSaveBar,
  AdminSection,
  AdminSwitchField,
  AdminTextareaField,
  AdminTextField,
} from "../../_components/admin-fields";
import { formatAdminDate } from "../../_components/admin-format";
import { AdminStatusBadge } from "../../_components/admin-status-badge";
import { parseCountries } from "../artist-countries";

export function ArtistDetail({ id }: { id: number }) {
  const { artist, isLoading, isError, form, save, isSaving } = useAdminArtist(id);
  const { values, setField } = form;
  // Raw text while typing, so separators aren't stripped mid-entry.
  const [countriesText, setCountriesText] = useState<string | null>(null);

  const discard = () => {
    form.reset();
    setCountriesText(null);
  };

  return (
    <AdminDetailShell
      backHref="/admin/artists"
      backLabel="All artists"
      title={artist?.name}
      subtitle={
        artist && (
          <>
            Updated {formatAdminDate(artist.updated_at)} ·{" "}
            <Link href={`/canvas/${artist.slug}`} target="_blank" className="underline">
              View public page
            </Link>
          </>
        )
      }
      badges={
        artist && <AdminStatusBadge active={artist.verified} activeLabel="Verified" inactiveLabel="Unverified" />
      }
      aside={
        <AdminSection title="History">
          <AdminAuditLog entity="artist" entityId={id} />
        </AdminSection>
      }
      isLoading={isLoading}
      isError={isError}
    >
      <AdminSection title="Details">
        <AdminFieldGrid>
          <AdminTextField id="name" label="Name" value={values.name} onChange={(value) => setField("name", value)} />
          <AdminTextField id="slug" label="Slug" value={values.slug} onChange={(value) => setField("slug", value)} />
          <AdminTextField
            id="image-url"
            label="Image URL"
            type="url"
            value={values.image_url}
            onChange={(value) => setField("image_url", value || null)}
          />
          <AdminTextField
            id="countries"
            label="Countries"
            placeholder="NG, GH, KE"
            value={countriesText ?? values.countries?.join(", ") ?? ""}
            onChange={(value) => {
              setCountriesText(value);
              setField("countries", parseCountries(value));
            }}
          />
          <AdminTextField
            id="songstats-id"
            label="Songstats artist ID"
            value={values.songstats_artist_id}
            onChange={(value) => setField("songstats_artist_id", value || null)}
          />
          <AdminSwitchField
            id="verified"
            label="Verified"
            checked={values.verified}
            onChange={(checked) => setField("verified", checked)}
          />
          <AdminTextareaField
            id="bio"
            label="Bio"
            placeholder="Leave empty to use the generated bio"
            value={values.bio}
            onChange={(value) => setField("bio", value || null)}
          />
        </AdminFieldGrid>
        <AdminSaveBar isDirty={form.isDirty} isSaving={isSaving} onSave={save} onReset={discard} />
      </AdminSection>
    </AdminDetailShell>
  );
}
