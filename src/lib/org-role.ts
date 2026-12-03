export type OrgRole = "owner" | "manager" | "member";

type RoleProfile = {
  role?: string | null;
  receives_reports?: boolean;
  business_type?: string;
} | null | undefined;

const ORG_ROLE_LABELS: Record<string, string> = {
  owner: "Owner",
  manager: "Manager",
  member: "Member",
};

export const orgRoleLabel = (role: string | null | undefined) =>
  ORG_ROLE_LABELS[role ?? ""] ?? "—";

export const isOrgManager = (profile: RoleProfile) =>
  profile?.role === "owner" || profile?.role === "manager";

// Agency (Vendor) staff get the manager screens on every campaign they run.
export const canManageCampaigns = (profile: RoleProfile) =>
  profile?.business_type === "Vendor" || isOrgManager(profile);

export const canViewReports = (profile: RoleProfile) =>
  canManageCampaigns(profile) || Boolean(profile?.receives_reports);

// The access choices shown in the UI, stored as a role plus the receives_reports flag.
export type AccessLevel = "manager" | "member_reports" | "member";

export const toAccessLevel = (
  role: string | null | undefined,
  receivesReports: boolean,
): AccessLevel => {
  if (role === "owner" || role === "manager") return "manager";
  return receivesReports ? "member_reports" : "member";
};

export const fromAccessLevel = (
  level: AccessLevel,
): { role: "manager" | "member"; receives_reports: boolean } => ({
  role: level === "manager" ? "manager" : "member",
  receives_reports: level === "member_reports",
});
