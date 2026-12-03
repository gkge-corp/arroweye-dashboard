"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { Switch } from "@/components/ui/switch";
import { AdminSelect, type AdminOption } from "./admin-filter-select";

const INPUT_CLASS =
  "h-10 w-full rounded-full border border-input bg-background px-4 text-sm outline-none placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-ring/40 disabled:opacity-60";

const LABEL_CLASS = "text-xs font-normal text-muted-foreground";

export function AdminDetailShell({
  backHref,
  backLabel,
  title,
  subtitle,
  badges,
  aside,
  isLoading,
  isError,
  children,
}: {
  backHref: string;
  backLabel: string;
  title?: ReactNode;
  subtitle?: ReactNode;
  badges?: ReactNode;
  /** Side column on wide screens, below the content otherwise. */
  aside?: ReactNode;
  isLoading: boolean;
  isError: boolean;
  children: ReactNode;
}) {
  return (
    <div className="space-y-6">
      <Link
        href={backHref}
        className="inline-flex items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground"
      >
        <ArrowLeft className="size-4" />
        {backLabel}
      </Link>

      {isLoading && (
        <div className="space-y-4">
          <Skeleton className="h-8 w-64" />
          <Skeleton className="h-72 w-full rounded-[12px]" />
        </div>
      )}
      {isError && <p className="text-sm text-muted-foreground">This record could not be loaded.</p>}

      {!isLoading && !isError && (
        <>
          <header className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-[22px] font-semibold tracking-[-0.02em] break-all">{title}</h2>
              {badges}
            </div>
            {subtitle && <p className="text-sm text-muted-foreground">{subtitle}</p>}
          </header>
          <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_380px]">
            <div className="space-y-6">{children}</div>
            {aside && <aside className="xl:sticky xl:top-6">{aside}</aside>}
          </div>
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
    <section className="rounded-[12px] border border-border bg-card">
      <div className="flex min-h-14 items-center justify-between gap-3 border-b border-border px-5 py-3">
        <h3 className="text-[12px] uppercase tracking-[.1rem] text-muted-foreground">{title}</h3>
        {action}
      </div>
      <div className="p-5">{children}</div>
    </section>
  );
}

export function AdminFieldGrid({ children }: { children: ReactNode }) {
  return <div className="grid gap-x-4 gap-y-5 sm:grid-cols-2">{children}</div>;
}

/** Bordered list of rows, or a dashed placeholder when there are none. */
export function AdminRowList({ isEmpty, empty, children }: {
  isEmpty: boolean;
  empty: string;
  children: ReactNode;
}) {
  if (isEmpty) {
    return (
      <p className="rounded-[12px] border border-dashed border-border py-8 text-center text-sm text-muted-foreground">
        {empty}
      </p>
    );
  }
  return <ul className="divide-y divide-border rounded-[12px] border border-border">{children}</ul>;
}

export function AdminRow({ children }: { children: ReactNode }) {
  return <li className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 text-sm">{children}</li>;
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
      <Label htmlFor={id} className={LABEL_CLASS}>{label}</Label>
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

export function AdminTextareaField({
  id,
  label,
  value,
  onChange,
  placeholder,
}: {
  id: string;
  label: string;
  value: string | null;
  onChange: (value: string) => void;
  placeholder?: string;
}) {
  return (
    <div className="space-y-1.5 sm:col-span-2">
      <Label htmlFor={id} className={LABEL_CLASS}>{label}</Label>
      <textarea
        id={id}
        rows={6}
        value={value ?? ""}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        className="w-full rounded-2xl border border-input bg-background px-4 py-3 text-sm leading-relaxed outline-none placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-ring/40"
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
      <Label htmlFor={id} className={LABEL_CLASS}>{label}</Label>
      <AdminSelect
        id={id}
        value={value}
        options={options}
        onChange={onChange}
        disabled={disabled}
        className="h-10 w-full rounded-full px-4"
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
    <div className="flex items-center justify-between gap-4 rounded-[12px] border border-border px-4 py-3">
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
    <div className="mt-6 flex items-center justify-end gap-2 border-t border-border pt-5">
      <span className="mr-auto text-xs text-muted-foreground">{isDirty ? "Unsaved changes" : "No changes"}</span>
      <Button variant="outline" size="lg" className="h-10 rounded-full px-5 text-sm" disabled={!isDirty || isSaving} onClick={onReset}>
        Discard
      </Button>
      <Button size="lg" className="h-10 rounded-full px-5 text-sm" disabled={!isDirty || isSaving} onClick={onSave}>
        {isSaving ? "Saving…" : "Save changes"}
      </Button>
    </div>
  );
}
