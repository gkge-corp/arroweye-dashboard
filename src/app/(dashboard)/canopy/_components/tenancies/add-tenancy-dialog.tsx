"use client";

import { Loader2, Plus } from "lucide-react";
import { DatePicker } from "@/app/(dashboard)/chaser/_components/date-picker";
import { inputClassName } from "@/app/(dashboard)/chaser/_components/field-classes";
import { OptionSelect, type SelectOption } from "@/app/(dashboard)/chaser/_components/option-select";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Field, FieldError, FieldLabel, FieldLegend, FieldSet } from "@/components/ui/field";
import { useAddTenancy, type AddTenancyField } from "@/hooks/canopy/use-add-tenancy";
import { cn } from "@/lib/utils";
import { PropertyPicker } from "./property-picker";

const idOf = (field: AddTenancyField) => `new-tenancy-${field}`;

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <FieldSet>
      <FieldLegend className="mb-3 text-[14px] font-semibold">{title}</FieldLegend>
      <div className="grid gap-x-3 gap-y-4 sm:grid-cols-2">{children}</div>
    </FieldSet>
  );
}

interface FormFieldProps {
  field: AddTenancyField;
  label: string;
  error?: string;
  className?: string;
  children: React.ReactNode;
}

function FormField({ field, label, error, className, children }: FormFieldProps) {
  return (
    <Field data-invalid={!!error} className={cn("min-w-0 content-start gap-1.5", className)}>
      <FieldLabel htmlFor={idOf(field)} className="text-[13px] font-medium">
        {label}
      </FieldLabel>
      {children}
      <FieldError className="text-[13px]">{error}</FieldError>
    </Field>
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
  const { isOpen, setOpen, draft, set, submit, errors, isVacant } = useAddTenancy(onAdd);

  const input = (field: AddTenancyField, extra?: React.ComponentProps<"input">) => (
    <input
      id={idOf(field)}
      aria-invalid={!!errors[field]}
      value={draft[field]}
      onChange={(event) => set(field)(event.target.value)}
      {...extra}
      className={cn(inputClassName, "aria-invalid:border-red-500", extra?.className)}
    />
  );
  const date = (field: AddTenancyField, min?: string) => (
    <DatePicker id={idOf(field)} value={draft[field]} min={min || undefined} onChange={set(field)} clearable hasYearPicker />
  );

  return (
    <Dialog open={isOpen} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button size="lg">
          <Plus /> Add tenancy
        </Button>
      </DialogTrigger>
      <DialogContent className="gap-0 overflow-hidden p-0 sm:max-w-xl">
        <form
          noValidate
          className="flex max-h-[calc(100dvh-2rem)] min-w-0 flex-col"
          onSubmit={(event) => {
            event.preventDefault();
            submit();
          }}
        >
          <DialogHeader className="border-b px-5 py-4 pr-12">
            <DialogTitle className="text-[16px]">Add a tenancy</DialogTitle>
            <DialogDescription className="text-[13px]">For an empty unit, set Occupancy to Vacant and leave the tenant blank.</DialogDescription>
          </DialogHeader>
          <div className="grid min-h-0 flex-1 gap-6 overflow-y-auto px-5 py-5">
            <Section title="Property and unit">
              <FormField field="property" label="Property" error={errors.property} className="sm:col-span-2">
                <PropertyPicker
                  id={idOf("property")}
                  value={draft.property}
                  properties={properties}
                  canAdd={canAddProperty}
                  isInvalid={!!errors.property}
                  onChange={set("property")}
                />
              </FormField>
              <FormField field="unit" label="Unit / space">
                {input("unit", { placeholder: "Shops A3 & A5" })}
              </FormField>
              <FormField field="occupancy_status" label="Occupancy">
                <OptionSelect aria-label="Occupancy" value={draft.occupancy_status} onChange={set("occupancy_status")} options={occupancyOptions} />
              </FormField>
            </Section>
            <Section title="Tenant">
              <FormField field="tenant" label={isVacant ? "Name (optional)" : "Name"} error={errors.tenant}>
                {input("tenant")}
              </FormField>
              <FormField field="contacts" label="Contact numbers">
                {input("contacts")}
              </FormField>
            </Section>
            <Section title="Lease">
              <FormField field="start_date" label="Lease start">
                {date("start_date")}
              </FormField>
              <FormField field="end_date" label="Lease expiry" error={errors.end_date}>
                {date("end_date", draft.start_date)}
              </FormField>
            </Section>
            <Section title="Rent">
              <FormField field="rent" label="Annual rent" error={errors.rent}>
                <div className="relative">
                  <span className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-[14px] text-zinc-500">₦</span>
                  {input("rent", { inputMode: "decimal", placeholder: "300,000", className: "pl-7 tabular-nums" })}
                </div>
              </FormField>
              <FormField field="rent_status" label="Rent status">
                <OptionSelect aria-label="Rent status" value={draft.rent_status} onChange={set("rent_status")} options={rentOptions} />
              </FormField>
              <FormField field="next_due_date" label="Next rent due">
                {date("next_due_date")}
              </FormField>
            </Section>
          </div>
          <DialogFooter className="border-t px-5 py-3">
            <DialogClose asChild>
              <Button type="button" variant="outline" size="lg" className="h-10 px-4">
                Cancel
              </Button>
            </DialogClose>
            <Button type="submit" size="lg" className="h-10 px-4" disabled={isAdding}>
              {isAdding && <Loader2 className="animate-spin" />}
              {isAdding ? "Adding…" : "Add tenancy"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
