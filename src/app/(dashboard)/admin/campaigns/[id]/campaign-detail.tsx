"use client";

import { useState } from "react";
import Link from "next/link";
import { X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAdminCampaign } from "@/hooks/admin/use-admin-campaign";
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
import { CAMPAIGN_STATUS_OPTIONS } from "../campaign-options";

function AddMemberForm({ onAdd, disabled }: { onAdd: (email: string, onDone: () => void) => void; disabled: boolean }) {
  const [email, setEmail] = useState("");

  return (
    <form
      className="flex gap-2"
      onSubmit={(event) => {
        event.preventDefault();
        if (email.trim()) onAdd(email.trim(), () => setEmail(""));
      }}
    >
      <input
        type="email"
        value={email}
        onChange={(event) => setEmail(event.target.value)}
        placeholder="user@example.com"
        aria-label="Member email"
        className="h-9 w-56 rounded-full border border-input bg-background px-4 text-sm outline-none placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-ring/40"
      />
      <Button type="submit" className="h-9 rounded-full px-4 text-sm" disabled={disabled || !email.trim()}>
        Add
      </Button>
    </form>
  );
}

export function CampaignDetail({ id }: { id: number }) {
  const { campaign, isLoading, isError, form, save, addMember, removeMember, isSaving } = useAdminCampaign(id);
  const { values, setField } = form;

  // Older campaigns can carry a status outside the known list; keep it selectable.
  const statusOptions =
    campaign && !CAMPAIGN_STATUS_OPTIONS.some((option) => option.value === campaign.status)
      ? [...CAMPAIGN_STATUS_OPTIONS, { value: campaign.status, label: campaign.status }]
      : CAMPAIGN_STATUS_OPTIONS;

  return (
    <AdminDetailShell
      backHref="/admin/campaigns"
      backLabel="All campaigns"
      title={campaign?.title}
      subtitle={
        campaign && (
          <>
            {campaign.code || "No code"} · Created {formatAdminDate(campaign.created)} · Owner{" "}
            <Link href={`/admin/organizations/${campaign.owner_org.id}`} className="underline">
              {campaign.owner_org.name || "Untitled"}
            </Link>
            {campaign.agency_org && (
              <>
                {" "}
                · Agency{" "}
                <Link href={`/admin/organizations/${campaign.agency_org.id}`} className="underline">
                  {campaign.agency_org.name || "Untitled"}
                </Link>
              </>
            )}
          </>
        )
      }
      badges={
        campaign && (
          <>
            <AdminTag>{campaign.kind}</AdminTag>
            <AdminTag>{campaign.status}</AdminTag>
            {campaign.archived ? <AdminTag>Archived</AdminTag> : <AdminStatusBadge active={campaign.is_active} />}
          </>
        )
      }
      aside={
        <AdminSection title="History">
          <AdminAuditLog entity="campaign" entityId={id} />
        </AdminSection>
      }
      isLoading={isLoading}
      isError={isError}
    >
      <AdminSection title="Details">
        <AdminFieldGrid>
          <AdminTextField id="title" label="Title" value={values.title} onChange={(value) => setField("title", value)} />
          <AdminSelectField
            id="status"
            label="Status"
            value={values.status}
            options={statusOptions}
            onChange={(value) => setField("status", value)}
          />
          <AdminTextField
            id="artist-name"
            label="Artist name"
            value={values.artist_name}
            onChange={(value) => setField("artist_name", value || null)}
          />
          <AdminTextField
            id="isrc"
            label="ISRC"
            value={values.isrc}
            onChange={(value) => setField("isrc", value || null)}
          />
          <AdminSwitchField
            id="archived"
            label="Archived"
            checked={values.archived}
            onChange={(checked) => setField("archived", checked)}
          />
          <AdminSwitchField
            id="is-active"
            label="Active"
            description="Inactive campaigns are hidden from everyone but admins."
            checked={values.is_active}
            onChange={(checked) => setField("is_active", checked)}
          />
        </AdminFieldGrid>
        <AdminSaveBar isDirty={form.isDirty} isSaving={isSaving} onSave={save} onReset={form.reset} />
      </AdminSection>

      <AdminSection
        title={`Members (${campaign?.members.length ?? 0})`}
        action={<AddMemberForm onAdd={addMember} disabled={isSaving} />}
      >
        <AdminRowList isEmpty={!campaign?.members.length} empty="No members yet.">
          {campaign?.members.map((member) => (
            <AdminRow key={member.id}>
              <Link href={`/admin/users/${member.id}`} className="min-w-0 hover:underline">
                <span className="font-medium">{member.email}</span>
                <span className="ml-2 text-muted-foreground">{`${member.first_name} ${member.last_name}`.trim()}</span>
              </Link>
              <Button
                variant="ghost"
                size="icon-lg"
                className="rounded-full text-muted-foreground"
                aria-label={`Remove ${member.email}`}
                disabled={isSaving}
                onClick={() => removeMember(member.id)}
              >
                <X />
              </Button>
            </AdminRow>
          ))}
        </AdminRowList>
      </AdminSection>
    </AdminDetailShell>
  );
}
