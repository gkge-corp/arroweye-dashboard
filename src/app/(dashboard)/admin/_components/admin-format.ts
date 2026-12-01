import { format } from "date-fns";

export const formatAdminDate = (value: string | null | undefined) =>
  value ? format(new Date(value), "d MMM yyyy") : "—";

export const formatAdminDateTime = (value: string | null | undefined) =>
  value ? format(new Date(value), "d MMM yyyy, HH:mm") : "—";

// Audit fields arrive as API keys (seatLimit, is_active); show them as "Seat limit", "Is active".
export const humanizeKey = (key: string) => {
  const words = key
    .replace(/([a-z])([A-Z])/g, "$1 $2")
    .replace(/_/g, " ")
    .toLowerCase();
  return words.charAt(0).toUpperCase() + words.slice(1);
};

export const formatAuditValue = (value: unknown) => {
  if (value === null || value === undefined || value === "") return "—";
  if (typeof value === "boolean") return value ? "Yes" : "No";
  if (Array.isArray(value)) return value.join(", ") || "—";
  if (typeof value === "object") return JSON.stringify(value);
  return String(value);
};
