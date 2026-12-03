export interface AdminPage<T> {
  count: number;
  page: number;
  pages: number;
  results: T[];
}

export type PlatformRole = "admin" | "staff";
export type OrganizationKind = "agency" | "label" | "personal";
export type MemberRole = "owner" | "manager" | "member";
export type CampaignKind = "managed" | "spins";

export interface AdminUser {
  id: string;
  email: string;
  first_name: string;
  last_name: string;
  is_active: boolean;
  platform_role: PlatformRole | null;
  date_joined: string;
  last_login: string | null;
}

export interface AdminUserDetail extends AdminUser {
  memberships: {
    id: number;
    organization: { id: number; name: string | null; kind: OrganizationKind };
    role: MemberRole;
    is_active: boolean;
  }[];
}

export interface AdminOrganization {
  id: number;
  name: string | null;
  kind: OrganizationKind;
  verified: boolean;
  onboarded: boolean;
  is_active: boolean;
  seat_limit: number;
  phone: string | null;
  place_of_business: string | null;
  created: string | null;
  member_count: number;
}

export interface AdminOrganizationMember {
  id: number;
  user: { id: string; email: string };
  display_name: string;
  role: MemberRole;
  is_active: boolean;
  receives_reports: boolean;
}

export interface AdminOrganizationDetail extends AdminOrganization {
  members: AdminOrganizationMember[];
}

export interface AdminCampaign {
  id: number;
  title: string;
  code: string | null;
  status: string;
  kind: CampaignKind;
  archived: boolean;
  is_active: boolean;
  artist_name: string | null;
  isrc: string | null;
  created: string | null;
  owner_org: { id: number; name: string | null };
  agency_org: { id: number; name: string | null } | null;
}

export interface AdminCampaignDetail extends AdminCampaign {
  members: { id: string; email: string; first_name: string; last_name: string }[];
}

export interface AdminArtist {
  id: number;
  name: string;
  slug: string;
  image_url: string | null;
  countries: string[];
  verified: boolean;
  songstats_artist_id: string | null;
  bio: string | null;
  created_at: string;
  updated_at: string;
}

export interface AdminAuditEntry {
  id: number;
  entity: string;
  entity_id: string;
  action: string;
  before: Record<string, unknown> | null;
  after: Record<string, unknown> | null;
  created_at: string;
  actor: { id: string; email: string };
}

export type AdminListParams = Record<string, string | number | undefined>;

export type AdminUserPatch = Partial<
  Pick<AdminUser, "first_name" | "last_name" | "is_active" | "platform_role">
>;
export type AdminOrganizationPatch = Partial<
  Pick<AdminOrganization, "name" | "kind" | "verified" | "onboarded" | "seat_limit" | "is_active">
>;
export type AdminMemberPatch = Partial<
  Pick<AdminOrganizationMember, "role" | "is_active" | "receives_reports">
>;
export type AdminCampaignPatch = Partial<
  Pick<AdminCampaign, "title" | "status" | "archived" | "is_active" | "artist_name" | "isrc">
> & { owner_org_id?: number; agency_org_id?: number | null };
export type AdminArtistInput = Pick<AdminArtist, "name" | "slug"> &
  Partial<Pick<AdminArtist, "image_url" | "countries" | "verified" | "songstats_artist_id" | "bio">>;
