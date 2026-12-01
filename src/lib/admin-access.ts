import type { AuthenticatedUser } from "@/types/api";

type WithPlatformRole = Pick<AuthenticatedUser, "platform_role"> | null | undefined;

const PLATFORM_STAFF_ROLES = ["admin", "staff"];

// Mirrors the API's requirePlatformStaff guard on /api/admin.
export const isPlatformStaff = (user: WithPlatformRole) =>
  PLATFORM_STAFF_ROLES.includes(user?.platform_role ?? "");

// Only admins can grant or remove platform roles.
export const isPlatformAdmin = (user: WithPlatformRole) => user?.platform_role === "admin";
