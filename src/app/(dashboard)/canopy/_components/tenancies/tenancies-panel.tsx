"use client";

import { useCanopyAccess } from "@/hooks/canopy/use-canopy-access";
import { useCanopyRegisterQuery } from "@/hooks/canopy/use-canopy-register";
import { useCanopyTenancies } from "@/hooks/canopy/use-canopy-tenancies";
import { useTenancyFilters } from "@/hooks/canopy/use-tenancy-filters";
import { TenanciesSkeleton } from "../canopy-skeletons";
import { NoTenancies } from "./no-tenancies";
import { AddTenancyDialog } from "./add-tenancy-dialog";
import { SaveStatus } from "./save-status";
import { TenanciesTable } from "./tenancies-table";
import { TenancyStats } from "./tenancy-stats";
import { TenancyToolbar } from "./tenancy-toolbar";

export function TenanciesPanel() {
  const { access, can } = useCanopyAccess();
  const { data: register } = useCanopyRegisterQuery();
  const { list, isError, canEdit, saveState, edit, add, isAdding } = useCanopyTenancies();
  const filters = useTenancyFilters(list?.tenancies ?? []);

  if (isError) return <p className="text-[14px] text-zinc-500">The tenancies could not be loaded. Refresh to try again.</p>;
  if (!list) return <TenanciesSkeleton />;

  const notSet = { value: "", label: "Not set" };
  const rentOptions = [notSet, ...list.rent_statuses];
  const occupancyOptions = [notSet, ...list.occupancy_statuses];
  const isAdmin = access?.role === "admin";
  const addButton = canEdit && (isAdmin || list.properties.length > 0) && (
    <AddTenancyDialog properties={list.properties} rentOptions={rentOptions} occupancyOptions={occupancyOptions} canAddProperty={isAdmin} isAdding={isAdding} onAdd={add} />
  );

  if (!list.tenancies.length) return <NoTenancies action={addButton} />;

  return (
    <section className="space-y-4">
      <TenancyStats
        total={list.tenancies.length}
        missing={list.tenancies.filter((tenancy) => tenancy.missing.length > 0).length}
        onlyMissing={filters.onlyMissing}
        onToggleMissing={() => filters.setOnlyMissing(!filters.onlyMissing)}
        registerIssues={can("register.manage") ? { count: register?.issues.length } : undefined}
      />
      <div className="flex flex-wrap items-end justify-between gap-x-4 gap-y-1">
        <div>
          <h2 className="text-[16px] font-semibold">Tenancies</h2>
          <p className="text-[13px] text-zinc-500">
            {canEdit ? "Click a cell to edit it. " : ""}
            {list.is_register_connected ? "Changes go to the register sheet too, and edits made there show up here." : ""}
          </p>
        </div>
        <SaveStatus state={saveState} />
      </div>
      <TenancyToolbar filters={filters} properties={list.properties}>
        {addButton}
      </TenancyToolbar>
      <TenanciesTable
        tenancies={filters.shown}
        options={{ property: list.properties.map((name) => ({ value: name, label: name })), occupancy: occupancyOptions, rent: rentOptions }}
        changesSheet={list.is_register_connected}
        onEdit={canEdit ? edit : undefined}
      />
    </section>
  );
}
