"use client";

import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from "recharts";
import { ChartContainer, ChartLegend, ChartLegendContent, ChartTooltip, type ChartConfig } from "@/components/ui/chart";
import { formatNaira } from "@/lib/canopy/format";
import type { CanopyPropertyLine } from "@/types/canopy-reports";

const SHOWN = 8;

const CONFIG = {
  rent_collected: { label: "Rent collected", color: "#17954c" },
  operating_expenses: { label: "Operating expenses", color: "#7a5bd6" },
} satisfies ChartConfig;

const compact = new Intl.NumberFormat("en-NG", { notation: "compact", maximumFractionDigits: 1 });
const shorten = (name: string) => (name.length > 18 ? `${name.slice(0, 17)}…` : name);

function PropertyTooltip({ active, payload }: { active?: boolean; payload?: readonly { payload?: CanopyPropertyLine }[] }) {
  const property = payload?.[0]?.payload;
  if (!active || !property) return null;
  const lines = [
    ["Rent collected", property.rent_collected],
    ["Operating expenses", property.operating_expenses],
    ["Net operating income", property.net_operating_income],
  ] as const;
  return (
    <div className="space-y-1 rounded-lg border bg-popover px-3 py-2 text-[12px] shadow-md">
      <p className="font-medium">{property.name}</p>
      {lines.map(([label, value]) => (
        <p key={label} className="flex justify-between gap-6">
          <span className="text-muted-foreground">{label}</span>
          <span className="font-medium tabular-nums">{value === null ? "–" : formatNaira(value)}</span>
        </p>
      ))}
    </div>
  );
}

/** Rent collected against expenses, for the properties with the most money moving. */
export function PropertyChart({ properties }: { properties: CanopyPropertyLine[] }) {
  const moved = (property: CanopyPropertyLine) => property.rent_collected + property.operating_expenses;
  const active = properties.filter((property) => moved(property) > 0).sort((a, b) => moved(b) - moved(a));
  if (!active.length) return null;
  const shown = active.slice(0, SHOWN);

  return (
    <figure className="rounded-xl border border-zinc-200 p-4 dark:border-zinc-800">
      <figcaption className="mb-3">
        <h3 className="text-[14px] font-medium">Income and expenses by property</h3>
        <p className="text-[13px] text-zinc-500">
          {active.length > SHOWN
            ? `The ${SHOWN} properties with the most money moving. All of them are in the list below.`
            : active.length < properties.length
              ? "Properties with no money recorded in this period aren't drawn."
              : "Cash recorded in this period."}
        </p>
      </figcaption>
      <ChartContainer config={CONFIG} className="aspect-auto w-full" style={{ height: shown.length * 56 + 64 }}>
        <BarChart data={shown} layout="vertical" barGap={2} barCategoryGap="28%" margin={{ left: 0, right: 16 }} accessibilityLayer>
          <CartesianGrid horizontal={false} />
          <XAxis type="number" tickCount={4} tickLine={false} axisLine={false} tickFormatter={(value: number) => `₦${compact.format(value)}`} />
          <YAxis type="category" dataKey="name" width={124} tickLine={false} axisLine={false} tickFormatter={shorten} />
          <ChartTooltip content={<PropertyTooltip />} />
          <ChartLegend itemSorter={null} content={<ChartLegendContent />} />
          <Bar dataKey="rent_collected" fill="var(--color-rent_collected)" maxBarSize={16} radius={[0, 4, 4, 0]} isAnimationActive={false} />
          <Bar dataKey="operating_expenses" fill="var(--color-operating_expenses)" maxBarSize={16} radius={[0, 4, 4, 0]} isAnimationActive={false} />
        </BarChart>
      </ChartContainer>
    </figure>
  );
}
