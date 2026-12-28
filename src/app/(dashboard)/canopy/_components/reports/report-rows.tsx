"use client";

import { useTenantPanel } from "@/hooks/canopy/use-tenant-panel";
import { countOf, describeProperty, formatAmount, formatDate, formatNaira } from "@/lib/canopy/format";
import { OCCUPANCY_LABELS, PRIORITY_LABELS, RENT_STATUS_LABELS, REPAIR_STATUS_LABELS } from "@/lib/canopy/labels";
import type { CanopyEntryRow, CanopyFigureRows, CanopyJobRow, CanopyPropertySummary, CanopyRentStatus, CanopyTenancyRow, CanopyUnitRow } from "@/types/canopy-reports";
import { StatusTag, type Tone } from "./status-tag";

const join = (...parts: (string | null | undefined | false)[]) => parts.filter(Boolean).join(" · ");

const RENT_TONES: Partial<Record<CanopyRentStatus, Tone>> = { paid: "good", overdue: "bad", part_paid: "attention", due_today: "attention" };

export const RentTag = ({ status }: { status: CanopyRentStatus | null }) =>
  status && <StatusTag tone={RENT_TONES[status]}>{RENT_STATUS_LABELS[status]}</StatusTag>;

/** A tenant's name, opening their panel for people who may see tenants. */
export function TenantName({ tenancyId, children }: { tenancyId: number | null; children: React.ReactNode }) {
  const { open, canOpen } = useTenantPanel();
  if (tenancyId === null || !canOpen) return <>{children}</>;
  return (
    <button
      type="button"
      onClick={() => open(tenancyId)}
      className="rounded-sm text-left underline decoration-zinc-300 underline-offset-2 outline-none hover:decoration-zinc-900 focus-visible:ring-2 focus-visible:ring-brand-500/40 dark:decoration-zinc-600 dark:hover:decoration-zinc-100"
    >
      {children}
    </button>
  );
}

function Row({ title, detail, note, value, tag }: { title: React.ReactNode; detail?: string; note?: string | null; value?: string | null; tag?: React.ReactNode }) {
  return (
    <li className="flex items-start justify-between gap-4 py-3">
      <div className="min-w-0 space-y-0.5">
        <p className="text-[14px] font-medium break-words">{title}</p>
        {detail && <p className="text-[13px] break-words text-zinc-500 dark:text-zinc-400">{detail}</p>}
        {note && <p className="text-[13px] break-words text-zinc-600 dark:text-zinc-300">{note}</p>}
      </div>
      {(value || tag) && (
        <div className="flex shrink-0 flex-col items-end gap-1">
          {value && <span className="text-[14px] font-medium tabular-nums">{value}</span>}
          {tag}
        </div>
      )}
    </li>
  );
}

const List = ({ children }: { children: React.ReactNode }) => <ul className="divide-y divide-zinc-100 dark:divide-zinc-800">{children}</ul>;

interface RowsProps<T> {
  rows: T[];
  /** Left out where the page is already about one property. */
  showProperty?: boolean;
}

const PropertyRows = ({ rows }: { rows: CanopyPropertySummary[] }) => (
  <List>
    {rows.map((property) => (
      <Row key={property.id} title={property.name} detail={describeProperty(property)} />
    ))}
  </List>
);

export const UnitRows = ({ rows, showProperty = true }: RowsProps<CanopyUnitRow>) => (
  <List>
    {rows.map((unit) => (
      <Row
        key={`${unit.property_id} ${unit.code}`}
        title={unit.code}
        detail={showProperty ? (unit.property ?? undefined) : undefined}
        note={unit.is_conflict ? "Its register rows disagree about whether it's occupied." : null}
        tag={
          <>
            <StatusTag tone={unit.status === "unclear" ? "attention" : unit.status === "occupied" ? "good" : "neutral"}>{OCCUPANCY_LABELS[unit.status]}</StatusTag>
            <span className="flex flex-col items-end gap-1 text-[13px]">
              {unit.tenancies.map((tenancy) => (
                <TenantName key={tenancy.id} tenancyId={tenancy.id}>
                  {tenancy.tenant ?? tenancy.ref ?? "Tenancy"}
                </TenantName>
              ))}
            </span>
          </>
        }
      />
    ))}
  </List>
);

export const TenancyRows = ({ rows, showProperty = true }: RowsProps<CanopyTenancyRow>) => (
  <List>
    {rows.map((tenancy) => (
      <Row
        key={tenancy.id}
        title={<TenantName tenancyId={tenancy.id}>{tenancy.tenant ?? tenancy.unit ?? tenancy.ref ?? "No tenant"}</TenantName>}
        detail={join(tenancy.ref, showProperty && tenancy.property, tenancy.tenant && tenancy.unit)}
        note={join(
          tenancy.end_date && `Lease ends ${formatDate(tenancy.end_date)}`,
          tenancy.next_due_date && `Next rent due ${formatDate(tenancy.next_due_date)}`,
        )}
        value={tenancy.rent === null ? "No rent" : formatNaira(tenancy.rent)}
        tag={<RentTag status={tenancy.rent_status} />}
      />
    ))}
  </List>
);

export const EntryRows = ({ rows, showProperty = true }: RowsProps<CanopyEntryRow>) => (
  <List>
    {rows.map((entry) => (
      <Row
        key={entry.id}
        title={<TenantName tenancyId={entry.tenancy_id}>{entry.description || entry.category || entry.code}</TenantName>}
        detail={join(formatDate(entry.date), entry.code, entry.related_code, showProperty && (entry.property ?? "Not matched to a property"))}
        note={join(entry.description && entry.category, entry.kind === "expense" && entry.business_unit)}
        value={`${entry.kind === "expense" ? "-" : ""}${formatAmount(entry.amount, entry.currency)}`}
        tag={
          entry.currency !== "NGN" && (
            <span className="text-[12px] text-zinc-500">{entry.naira === null ? "No exchange rate" : `Counted as ${formatNaira(entry.naira)}`}</span>
          )
        }
      />
    ))}
  </List>
);

const daysOf = ({ days, is_open }: CanopyJobRow) => days !== null && (is_open ? `open ${countOf(days, "day")}` : `took ${countOf(days, "day")}`);

export const JobRows = ({ rows, showProperty = true }: RowsProps<CanopyJobRow>) => (
  <List>
    {rows.map((job) => (
      <Row
        key={job.id}
        title={job.issue}
        detail={join(job.code, showProperty && (job.property ?? `No match for ${job.property_code}`), job.unit_code, `Reported ${formatDate(job.reported_on)}`, daysOf(job))}
        note={join(job.priority && `${PRIORITY_LABELS[job.priority]} priority`, job.contractor)}
        value={job.actual_cost === null ? null : formatNaira(job.actual_cost)}
        tag={<StatusTag tone={job.is_open ? "attention" : "good"}>{REPAIR_STATUS_LABELS[job.status]}</StatusTag>}
      />
    ))}
  </List>
);

export function FigureRows({ page, showProperty }: { page: CanopyFigureRows; showProperty: boolean }) {
  switch (page.kind) {
    case "property":
      return <PropertyRows rows={page.rows} />;
    case "unit":
      return <UnitRows rows={page.rows} showProperty={showProperty} />;
    case "tenancy":
      return <TenancyRows rows={page.rows} showProperty={showProperty} />;
    case "entry":
      return <EntryRows rows={page.rows} showProperty={showProperty} />;
    case "job":
      return <JobRows rows={page.rows} showProperty={showProperty} />;
  }
}
