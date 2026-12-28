import { countOf, formatNaira } from "@/lib/canopy/format";
import type { CanopyFigures, CanopyMoneyFigure, CanopyUnknownFigure } from "@/types/canopy-reports";
import { FigureTile, type OpenFigure } from "./figure-tile";
import { ReportSection } from "./report-section";

const WAITING = [
  { key: "rent_due", label: "Rent due" },
  { key: "outstanding_rent", label: "Outstanding rent" },
  { key: "collection_rate", label: "Collection rate" },
] as const;

function moneyTile(money: CanopyMoneyFigure | CanopyUnknownFigure, one: string) {
  if (money.value === null) return { value: null, hint: money.reason };
  const parts = [
    countOf(money.count, one),
    money.unallocated && `${formatNaira(money.unallocated)} not matched to a property`,
    money.usd_left_out && `$${money.usd_left_out.toLocaleString("en-US")} left out, no exchange rate`,
  ];
  return { value: formatNaira(money.value), hint: parts.filter(Boolean).join(" · ") };
}

export function FinancialSection({ figures, year, onOpen, children }: { figures: CanopyFigures; year: number; onOpen: OpenFigure; children?: React.ReactNode }) {
  const { net_operating_income: net, paid_without_receipt: withoutReceipt } = figures;
  const reasons = [...new Set(WAITING.map(({ key }) => figures[key].reason))];

  return (
    <ReportSection title="Financial performance" description="Cash received and spent. Click a figure to see its rows.">
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <FigureTile
          label="Rent collected"
          {...moneyTile(figures.rent_collected, "receipt")}
          figure="rent_collected"
          onOpen={onOpen}
          aside={
            withoutReceipt
              ? { figure: "paid_without_receipt", text: `${countOf(withoutReceipt, "tenancy", "tenancies")} marked Paid without a receipt` }
              : undefined
          }
        />
        <FigureTile label={`Annual rent, ${year}`} value={formatNaira(figures.annual_rent.value)} hint={countOf(figures.annual_rent.count, "tenancy", "tenancies")} figure="annual_rent" onOpen={onOpen} />
        <FigureTile label="Operating expenses" {...moneyTile(figures.operating_expenses, "expense")} figure="operating_expenses" onOpen={onOpen} />
        <FigureTile
          label="Net operating income"
          value={net.value === null ? null : formatNaira(net.value)}
          hint={net.value === null ? net.reason : "Rent collected less operating expenses"}
          figure="net_operating_income"
          onOpen={onOpen}
        />
      </div>
      <div className="rounded-xl bg-zinc-50 px-4 py-3.5 dark:bg-zinc-900">
        <dl className="grid grid-cols-3 gap-3">
          {WAITING.map(({ key, label }) => (
            <div key={key}>
              <dt className="text-[13px] text-zinc-500 dark:text-zinc-400">{label}</dt>
              <dd className="mt-1 text-[14px] font-medium">Waiting</dd>
            </div>
          ))}
        </dl>
        {reasons.map((reason) => (
          <p key={reason} className="mt-2 text-[12px] text-zinc-500 dark:text-zinc-400">
            {reason}
          </p>
        ))}
      </div>
      {children}
    </ReportSection>
  );
}
