"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { Switch } from "@/components/ui/switch";
import { AdminNativeSelect, type AdminOption } from "./admin-filter-select";

const INPUT_CLASS =
  "h-10 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring/40 disabled:opacity-60";

export function AdminDetailShell({
  backHref,
  backLabel,
  title,
  subtitle,
  isLoading,
  isError,
  children,
}: {
  backHref: string;
  backLabel: string;
  title?: ReactNode;
  subtitle?: ReactNode;
  isLoading: boolean;
  isError: boolean;
  children: ReactNode;
}) {
  return (
    <div className="space-y-6">
      <Link
        href={backHref}
        className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="size-4" />
        {backLabel}
      </Link>

      {isLoading && <Skeleton className="h-40 w-full rounded-xl" />}
      {isError && <p className="text-sm text-muted-foreground">This record could not be loaded.</p>}

      {!isLoading && !isError && (
        <>
          <div>
            <h2 className="text-xl font-semibold tracking-tight">{title}</h2>
            {subtitle && <p className="mt-1 text-sm text-muted-foreground">{subtitle}</p>}
          </div>
          {children}
        </>
      )}
    </div>
  );
}

export function AdminSection({ title, children, action }: {
  title: string;
  children: ReactNode;
  action?: ReactNode;
}) {
  return (
    <section className="rounded-xl border border-border p-5">
      <div className="mb-4 flex items-center justify-between gap-3">
        <h3 className="text-sm font-semibold">{title}</h3>
        {action}
      </div>
      {children}
    </section>
  );
}

export function AdminFieldGrid({ children }: { children: ReactNode }) {
  return <div className="grid gap-4 sm:grid-cols-2">{children}</div>;
}

export function AdminTextField({
  id,
  label,
  value,
  onChange,
  type = "text",
  disabled,
  placeholder,
}: {
  id: string;
  label: string;
  value: string | number | null;
  onChange: (value: string) => void;
  type?: "text" | "number" | "url";
  disabled?: boolean;
  placeholder?: string;
}) {
  return (
    <div className="space-y-1.5">
      <Label htmlFor={id}>{label}</Label>
      <input
        id={id}
        type={type}
        value={value ?? ""}
        onChange={(event) => onChange(event.target.value)}
        disabled={disabled}
        placeholder={placeholder}
        className={INPUT_CLASS}
      />
    </div>
  );
}

export function AdminSelectField({
  id,
  label,
  value,
  options,
  onChange,
  disabled,
}: {
  id: string;
  label: string;
  value: string;
  options: AdminOption[];
  onChange: (value: string) => void;
  disabled?: boolean;
}) {
  return (
    <div className="space-y-1.5">
      <Label htmlFor={id}>{label}</Label>
      <AdminNativeSelect
        id={id}
        value={value}
        options={options}
        onChange={onChange}
        disabled={disabled}
        className="h-10 rounded-lg"
      />
    </div>
  );
}

export function AdminSwitchField({
  id,
  label,
  description,
  checked,
  onChange,
  disabled,
}: {
  id: string;
  label: string;
  description?: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
  disabled?: boolean;
}) {
  return (
    <div className="flex items-start justify-between gap-4 rounded-lg border border-border px-4 py-3">
      <div>
        <Label htmlFor={id}>{label}</Label>
        {description && <p className="mt-0.5 text-xs text-muted-foreground">{description}</p>}
      </div>
      <Switch id={id} checked={checked} onCheckedChange={onChange} disabled={disabled} />
    </div>
  );
}

export function AdminSaveBar({
  isDirty,
  isSaving,
  onSave,
  onReset,
}: {
  isDirty: boolean;
  isSaving: boolean;
  onSave: () => void;
  onReset: () => void;
}) {
  return (
    <div className="flex justify-end gap-2 pt-4">
      <Button variant="outline" size="lg" disabled={!isDirty || isSaving} onClick={onReset}>
        Discard
      </Button>
      <Button size="lg" disabled={!isDirty || isSaving} onClick={onSave}>
        {isSaving ? "Saving…" : "Save changes"}
      </Button>
    </div>
  );
}
