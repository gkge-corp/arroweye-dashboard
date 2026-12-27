"use client";

import { useState } from "react";
import { cardClassName, inputClassName, labelClassName } from "@/app/(dashboard)/chaser/_components/field-classes";
import { Button } from "@/components/ui/button";
import type { CanopyMembersState } from "@/hooks/canopy/use-canopy-members";
import { CANOPY_ROLE_DESCRIPTIONS, type CanopyRole } from "@/types/canopy";
import { RoleSelect } from "./role-select";

export function AddMemberForm({ onAdd, isAdding }: { onAdd: CanopyMembersState["add"]; isAdding: boolean }) {
  const [email, setEmail] = useState("");
  const [role, setRole] = useState<CanopyRole>("property_manager");

  // Errors are shown by the API layer as a toast; the email stays so it can be corrected.
  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    onAdd({ email: email.trim(), role }, { onSuccess: () => setEmail("") });
  };

  return (
    <form onSubmit={submit} className={`${cardClassName} space-y-2`}>
      <div className="grid gap-3 sm:grid-cols-[1fr_200px_auto] sm:items-end">
        <label className="flex flex-col gap-1">
          <span className={labelClassName}>Email of their Arroweye account</span>
          <input
            type="email"
            required
            className={inputClassName}
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder="name@company.com"
          />
        </label>
        <div className="flex flex-col gap-1">
          <span className={labelClassName}>Role</span>
          <RoleSelect label="Role" value={role} onChange={setRole} />
        </div>
        <Button type="submit" size="lg" className="h-10 px-4" disabled={isAdding || !email.trim()}>
          {isAdding ? "Adding…" : "Add member"}
        </Button>
      </div>
      <p className="text-[13px] text-zinc-500">{CANOPY_ROLE_DESCRIPTIONS[role]}</p>
    </form>
  );
}
