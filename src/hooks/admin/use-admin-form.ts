import { useState } from "react";

/** Local edits layered over the loaded record; `changes` holds only fields that differ from it. */
export function useAdminForm<T extends object>(record: T | undefined) {
  const [draft, setDraft] = useState<Partial<T>>({});

  const values = { ...record, ...draft } as T;
  const changes = Object.fromEntries(
    Object.entries(draft).filter(
      ([key, value]) => JSON.stringify(record?.[key as keyof T] ?? null) !== JSON.stringify(value ?? null),
    ),
  ) as Partial<T>;

  const setField = <K extends keyof T>(key: K, value: T[K]) =>
    setDraft((current) => ({ ...current, [key]: value }));

  return {
    values,
    changes,
    isDirty: Object.keys(changes).length > 0,
    setField,
    reset: () => setDraft({}),
  };
}
