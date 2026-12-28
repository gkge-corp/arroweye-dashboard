"use client";

import { format } from "date-fns";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { useOpenTenant, useTenantProfile } from "@/hooks/canopy/use-tenant-panel";
import { formatAmount, formatDate, formatNaira } from "@/lib/canopy/format";
import { OCCUPANCY_LABELS, REPAIR_STATUS_LABELS } from "@/lib/canopy/labels";
import type { CanopyTenantProfile } from "@/types/canopy-reports";
import { TenantSkeleton, TextSkeleton } from "../canopy-skeletons";
import { RentTag, TenantName } from "../reports/report-rows";
import { StatusTag } from "../reports/status-tag";

function Details({ items }: { items: [label: string, value: React.ReactNode][] }) {
  return (
    <dl className="grid grid-cols-2 gap-x-4 gap-y-3">
      {items.map(([label, value]) => (
        <div key={label} className="min-w-0">
          <dt className="text-[12px] text-zinc-500 dark:text-zinc-400">{label}</dt>
          <dd className="text-[14px] break-words">{value || <span className="text-zinc-400">Not recorded</span>}</dd>
        </div>
      ))}
    </dl>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="space-y-2.5 border-t border-zinc-100 pt-5 dark:border-zinc-800">
      <h3 className="text-[14px] font-semibold">{title}</h3>
      {children}
    </section>
  );
}

function Lines({ rows, empty }: { rows: { key: string | number; title: React.ReactNode; detail: string; value?: React.ReactNode }[]; empty: string }) {
  if (!rows.length) return <p className="text-[13px] text-zinc-500">{empty}</p>;
  return (
    <ul className="space-y-3">
      {rows.map(({ key, title, detail, value }) => (
        <li key={key} className="flex items-start justify-between gap-3 text-[13px]">
          <span className="min-w-0">
            <span className="block break-words">{title}</span>
            <span className="block text-zinc-500">{detail}</span>
          </span>
          {value && <span className="shrink-0 font-medium tabular-nums">{value}</span>}
        </li>
      ))}
    </ul>
  );
}

const detail = (...parts: (string | null)[]) => parts.filter(Boolean).join(" · ");

function Profile({ profile }: { profile: CanopyTenantProfile }) {
  return (
    <div className="space-y-5">
      <div className="flex flex-wrap gap-1.5">
        {profile.has_ended && <StatusTag>Ended</StatusTag>}
        {profile.occupancy_status && <StatusTag tone={profile.occupancy_status === "occupied" ? "good" : "neutral"}>{OCCUPANCY_LABELS[profile.occupancy_status]}</StatusTag>}
        <RentTag status={profile.rent_status} />
      </div>
      <Details
        items={[
          ["Contact numbers", profile.contacts],
          ["Occupancy ID", profile.ref],
          ["Property", profile.property.name],
          ["Unit / space", profile.unit],
          ["Unit IDs", profile.units.map((unit) => unit.code).join(", ")],
          ...(profile.property.address === profile.property.name ? [] : [["Address", profile.property.address] satisfies [string, React.ReactNode]]),
        ]}
      />
      <Section title="Lease and rent">
        <Details
          items={[
            ["Lease start", formatDate(profile.start_date)],
            ["Lease expiry", formatDate(profile.end_date)],
            ["Annual rent", profile.rent === null ? null : formatNaira(profile.rent)],
            ["Rent year", profile.rent_year],
            ["Rent period start", formatDate(profile.rent_period_start)],
            ["Next rent due", formatDate(profile.next_due_date)],
          ]}
        />
      </Section>
      <Section title="Receipts">
        <Lines
          empty={profile.rent_status === "paid" ? "Marked Paid, but no receipt is recorded." : "No receipts recorded."}
          rows={profile.receipts.map((receipt) => ({
            key: receipt.code,
            title: receipt.description || receipt.code,
            detail: detail(formatDate(receipt.date), receipt.description && receipt.code),
            value: formatAmount(receipt.amount, receipt.currency),
          }))}
        />
      </Section>
      <Section title="Repairs in their units">
        <Lines
          empty="No repairs recorded."
          rows={profile.repairs.map((job) => ({
            key: job.code,
            title: job.issue,
            detail: detail(formatDate(job.reported_on), REPAIR_STATUS_LABELS[job.status]),
            value: job.actual_cost === null ? null : formatNaira(job.actual_cost),
          }))}
        />
      </Section>
      {profile.other_tenancies.length > 0 && (
        <Section title="Other tenancies">
          <Lines
            empty=""
            rows={profile.other_tenancies.map((other) => ({
              key: other.id,
              title: <TenantName tenancyId={other.id}>{other.unit ?? other.ref ?? "Tenancy"}</TenantName>,
              detail: detail(other.property, other.ref),
            }))}
          />
        </Section>
      )}
      <Section title="Occupancy history">
        <Lines
          empty="No changes recorded."
          rows={profile.occupancy_history.map(({ at, from, to }) => ({
            key: at,
            title: from ? `${OCCUPANCY_LABELS[from]} to ${to ? OCCUPANCY_LABELS[to].toLowerCase() : "not set"}` : `Recorded as ${to ? OCCUPANCY_LABELS[to].toLowerCase() : "not set"}`,
            detail: format(new Date(at), "d MMM yyyy, HH:mm"),
          }))}
        />
      </Section>
      <Section title="Checks and notes">
        <Details
          items={[
            ["Last verified", formatDate(profile.last_verified)],
            ["Verified by", profile.verified_by],
          ]}
        />
        {profile.notes && <p className="text-[13px] whitespace-pre-line text-zinc-600 dark:text-zinc-300">{profile.notes}</p>}
      </Section>
    </div>
  );
}

function TenantDetails({ tenancyId }: { tenancyId: number }) {
  const { data: profile, isLoadingError } = useTenantProfile(tenancyId);
  return (
    <>
      <SheetHeader className="pr-14 pb-3">
        {profile || isLoadingError ? (
          <>
            <SheetTitle className="text-[18px] font-semibold break-words">{profile ? (profile.tenant ?? "No tenant") : "Tenant"}</SheetTitle>
            <SheetDescription className="text-[13px]">{profile && detail(profile.property.name, profile.unit)}</SheetDescription>
          </>
        ) : (
          <>
            <SheetTitle className="sr-only">Tenant</SheetTitle>
            <SheetDescription className="sr-only">Loading their details</SheetDescription>
            <TextSkeleton className="h-6 w-3/5" />
            <TextSkeleton className="w-4/5" />
          </>
        )}
      </SheetHeader>
      <div className="min-h-0 flex-1 overflow-y-auto px-6 pb-6">
        {isLoadingError ? (
          <p className="text-[14px] text-zinc-500">These details could not be loaded. Close this and try again.</p>
        ) : profile ? (
          <Profile profile={profile} />
        ) : (
          <TenantSkeleton />
        )}
      </div>
    </>
  );
}

/** Everything known about one tenant's tenancy, opened from their name anywhere in Canopy. */
export function TenantPanel() {
  const { tenancyId, close } = useOpenTenant();
  return (
    <Sheet open={tenancyId !== null} onOpenChange={(isOpen) => !isOpen && close()}>
      <SheetContent className="data-[side=right]:w-full data-[side=right]:sm:max-w-md">{tenancyId !== null && <TenantDetails tenancyId={tenancyId} />}</SheetContent>
    </Sheet>
  );
}
