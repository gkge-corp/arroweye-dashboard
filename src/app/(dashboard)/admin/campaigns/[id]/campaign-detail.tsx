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
  AdminSaveBar,
  AdminSection,
  AdminSelectField,
  AdminSwitchField,
  AdminTextField,
} from "../../_components/admin-fields";
import { formatAdminDate } from "../../_components/admin-format";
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
        className="h-8 w-56 rounded-lg border border-input bg-background px-3 text-xs outline-none focus-visible:ring-2 focus-visible:ring-ring/40"
      />
      <Button type="submit" size="lg" disabled={disabled || !email.trim()}>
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
            {campaign.kind} · {campaign.code || "No code"} · Created {formatAdminDate(campaign.created)} · Owner{" "}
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
        {campaign?.members.length === 0 && <p className="text-sm text-muted-foreground">No members yet.</p>}
        <ul className="divide-y divide-border">
          {campaign?.members.map((member) => (
            <li key={member.id} className="flex items-center justify-between gap-3 py-2.5 text-sm">
              <Link href={`/admin/users/${member.id}`} className="hover:underline">
                <span className="font-medium">{member.email}</span>
                <span className="ml-2 text-muted-foreground">
                  {`${member.first_name} ${member.last_name}`.trim()}
                </span>
              </Link>
              <Button
                variant="ghost"
                size="icon"
                aria-label={`Remove ${member.email}`}
                disabled={isSaving}
                onClick={() => removeMember(member.id)}
              >
                <X />
              </Button>
            </li>
          ))}
        </ul>
      </AdminSection>

      <AdminSection title="History">
        <AdminAuditLog entity="campaign" entityId={id} />
      </AdminSection>
    </AdminDetailShell>
  );
}
