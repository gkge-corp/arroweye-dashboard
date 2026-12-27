import { Search } from "lucide-react";
import { inputClassName } from "@/app/(dashboard)/chaser/_components/field-classes";
import { OptionSelect } from "@/app/(dashboard)/chaser/_components/option-select";
import type { TenancyFilters } from "@/hooks/canopy/use-tenancy-filters";
import { cn } from "@/lib/utils";

interface TenancyToolbarProps {
  filters: TenancyFilters;
  properties: string[];
  children?: React.ReactNode;
}

export function TenancyToolbar({ filters, properties, children }: TenancyToolbarProps) {
  const propertyOptions = [{ value: "", label: "All properties" }, ...properties.map((name) => ({ value: name, label: name }))];

  return (
    <div className="flex flex-wrap items-center gap-2">
      <div className="relative w-full sm:w-60">
        <Search className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-zinc-400" />
        <input
          type="search"
          aria-label="Search tenancies"
          placeholder="Search tenant, unit or phone"
          value={filters.search}
          onChange={(event) => filters.setSearch(event.target.value)}
          className={cn(inputClassName, "h-8 pl-8 text-[13px]")}
        />
      </div>
      <OptionSelect
        aria-label="Filter by property"
        value={filters.property}
        onChange={filters.setProperty}
        options={propertyOptions}
        className="h-8 w-44 text-[13px]"
      />
      {children && <div className="sm:ml-auto">{children}</div>}
    </div>
  );
}
