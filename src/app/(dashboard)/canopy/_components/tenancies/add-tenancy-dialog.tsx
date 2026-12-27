"use client";

import { Plus } from "lucide-react";
import { inputClassName, labelClassName } from "@/app/(dashboard)/chaser/_components/field-classes";
import { OptionSelect, type SelectOption } from "@/app/(dashboard)/chaser/_components/option-select";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { useAddTenancy } from "@/hooks/canopy/use-add-tenancy";
import { cn } from "@/lib/utils";

function Field({ label, className, onChange, ...input }: { label: string; onChange: (value: string) => void } & Omit<React.ComponentProps<"input">, "onChange">) {
  return (
    <label className={cn("flex min-w-0 flex-col gap-1", className)}>
      <span className={labelClassName}>{label}</span>
      <input className={inputClassName} onChange={(event) => onChange(event.target.value)} {...input} />
    </label>
  );
}

interface AddTenancyDialogProps {
  properties: string[];
  rentOptions: SelectOption[];
  occupancyOptions: SelectOption[];
  /** Whether typing a new property name creates it. */
  canAddProperty: boolean;
  isAdding: boolean;
  onAdd: Parameters<typeof useAddTenancy>[0];
}

export function AddTenancyDialog({ properties, rentOptions, occupancyOptions, canAddProperty, isAdding, onAdd }: AddTenancyDialogProps) {
  const { isOpen, setOpen, draft, set, submit, canSubmit } = useAddTenancy(onAdd);

  return (
    <Dialog open={isOpen} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button size="lg">
          <Plus /> Add tenancy
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-lg">
        <form
          className="grid min-w-0 gap-4"
          onSubmit={(event) => {
            event.preventDefault();
            submit();
          }}
        >
          <DialogHeader>
            <DialogTitle className="text-[16px]">Add a tenancy</DialogTitle>
            <DialogDescription className="text-[13px]">For an empty unit, set Occupancy to Vacant and leave the tenant blank.</DialogDescription>
          </DialogHeader>
          <div className="grid gap-3 sm:grid-cols-2">
            {canAddProperty ? (
              <>
                <Field
                  label="Property"
                  required
                  list="canopy-properties"
                  placeholder="Pick one, or type a new name"
                  value={draft.property}
                  onChange={set("property")}
                />
                <datalist id="canopy-properties">
                  {properties.map((name) => (
                    <option key={name} value={name} />
                  ))}
                </datalist>
              </>
            ) : (
              <div className="flex min-w-0 flex-col gap-1">
                <span className={labelClassName}>Property</span>
                <OptionSelect
                  aria-label="Property"
                  placeholder="Pick a property"
                  value={draft.property}
                  onChange={set("property")}
                  options={properties.map((name) => ({ value: name, label: name }))}
                />
              </div>
            )}
            <Field label="Unit / space" placeholder="Shops A3 & A5" value={draft.unit} onChange={set("unit")} />
            <Field label="Tenant" required={draft.occupancy_status !== "vacant"} value={draft.tenant} onChange={set("tenant")} />
            <Field label="Contact numbers" value={draft.contacts} onChange={set("contacts")} />
            <Field label="Annual rent (₦)" type="number" min={0} step="0.01" value={draft.rent} onChange={set("rent")} />
            <div className="flex min-w-0 flex-col gap-1">
              <span className={labelClassName}>Rent status</span>
              <OptionSelect aria-label="Rent status" value={draft.rent_status} onChange={set("rent_status")} options={rentOptions} />
            </div>
            <div className="flex min-w-0 flex-col gap-1">
              <span className={labelClassName}>Occupancy</span>
              <OptionSelect aria-label="Occupancy" value={draft.occupancy_status} onChange={set("occupancy_status")} options={occupancyOptions} />
            </div>
            <Field label="Next rent due" type="date" value={draft.next_due_date} onChange={set("next_due_date")} />
            <Field label="Lease start" type="date" value={draft.start_date} onChange={set("start_date")} />
            <Field label="Lease expiry" type="date" min={draft.start_date || undefined} value={draft.end_date} onChange={set("end_date")} />
          </div>
          <DialogFooter>
            <Button type="submit" size="lg" className="h-10 px-4" disabled={!canSubmit || isAdding}>
              {isAdding ? "Adding…" : "Add tenancy"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
