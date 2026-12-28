import { OptionSelect } from "@/app/(dashboard)/chaser/_components/option-select";
import type { CanopyFigures } from "@/types/canopy-reports";
import { FigureTile, type OpenFigure } from "./figure-tile";
import { ReportSection } from "./report-section";

const EXPIRY_OPTIONS = ["30", "60", "90", "180"].map((days) => ({ value: days, label: `Next ${days} days` }));

interface OverviewSectionProps {
  title: string;
  figures: CanopyFigures;
  /** Shows the number of properties, on the portfolio. */
  showProperties?: boolean;
  expiryDays: number;
  onExpiryDays: (days: string) => void;
  onOpen: OpenFigure;
}

export function OverviewSection({ title, figures, showProperties, expiryDays, onExpiryDays, onOpen }: OverviewSectionProps) {
  const unsettled = [
    figures.under_verification_units && `${figures.under_verification_units} under verification`,
    figures.unclear_units && `${figures.unclear_units} unclear`,
  ].filter(Boolean);

  return (
    <ReportSection
      title={title}
      action={
        <label className="flex items-center gap-2 text-[13px] text-zinc-500">
          Leases expiring
          <OptionSelect aria-label="Leases expiring in" value={String(expiryDays)} onChange={onExpiryDays} options={EXPIRY_OPTIONS} className="h-8 w-36 text-[13px] data-[size=default]:h-8" />
        </label>
      }
    >
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <FigureTile
          label="Occupancy rate"
          value={figures.occupancy_rate === null ? null : `${figures.occupancy_rate}%`}
          hint={figures.occupancy_rate === null ? "No units with a clear status." : "Of occupied and vacant units"}
          figure="occupancy_rate"
          onOpen={onOpen}
        />
        <FigureTile
          label="Occupied units"
          value={figures.occupied_units}
          hint={`Of ${figures.units}${showProperties ? ` in ${figures.properties} ${figures.properties === 1 ? "property" : "properties"}` : ""}`}
          figure="occupied_units"
          onOpen={onOpen}
        />
        <FigureTile label="Vacant units" value={figures.vacant_units} hint={unsettled.length ? `Also ${unsettled.join(", ")}` : undefined} figure="vacant_units" onOpen={onOpen} />
        <FigureTile
          label={`Leases expiring in ${expiryDays} days`}
          value={figures.lease_expiries}
          figure="lease_expiries"
          onOpen={onOpen}
          aside={figures.expired_leases ? { figure: "expired_leases", text: `${figures.expired_leases} already expired, still occupied` } : undefined}
        />
      </div>
    </ReportSection>
  );
}
