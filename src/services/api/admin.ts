import apiRequest from "@/Server/Api";
import type {
  AdminArtist,
  AdminArtistInput,
  AdminAuditEntry,
  AdminCampaign,
  AdminCampaignDetail,
  AdminCampaignPatch,
  AdminListParams,
  AdminMemberPatch,
  AdminOrganization,
  AdminOrganizationDetail,
  AdminOrganizationPatch,
  AdminPage,
  AdminUser,
  AdminUserDetail,
  AdminUserPatch,
} from "@/types/admin";

export type AdminResource = "users" | "organizations" | "campaigns" | "artists";

export type AdminListItem = {
  users: AdminUser;
  organizations: AdminOrganization;
  campaigns: AdminCampaign;
  artists: AdminArtist;
};

export const getAdminList = <R extends AdminResource>(
  resource: R,
  params: AdminListParams,
): Promise<AdminPage<AdminListItem[R]>> =>
  apiRequest({ method: "GET", url: `/api/admin/${resource}`, params });

export const getAdminUser = (id: string): Promise<AdminUserDetail> =>
  apiRequest({ method: "GET", url: `/api/admin/users/${id}` });

export const updateAdminUser = (id: string, data: AdminUserPatch): Promise<AdminUserDetail> =>
  apiRequest({ method: "PATCH", url: `/api/admin/users/${id}`, data });

export const getAdminOrganization = (id: number): Promise<AdminOrganizationDetail> =>
  apiRequest({ method: "GET", url: `/api/admin/organizations/${id}` });

export const updateAdminOrganization = (
  id: number,
  data: AdminOrganizationPatch,
): Promise<AdminOrganizationDetail> =>
  apiRequest({ method: "PATCH", url: `/api/admin/organizations/${id}`, data });

export const updateAdminOrganizationMember = (
  organizationId: number,
  memberId: number,
  data: AdminMemberPatch,
): Promise<AdminOrganizationDetail> =>
  apiRequest({
    method: "PATCH",
    url: `/api/admin/organizations/${organizationId}/members/${memberId}`,
    data,
  });

export const getAdminCampaign = (id: number): Promise<AdminCampaignDetail> =>
  apiRequest({ method: "GET", url: `/api/admin/campaigns/${id}` });

export const updateAdminCampaign = (
  id: number,
  data: AdminCampaignPatch,
): Promise<AdminCampaignDetail> =>
  apiRequest({ method: "PATCH", url: `/api/admin/campaigns/${id}`, data });

export const addAdminCampaignMember = (id: number, email: string): Promise<AdminCampaignDetail> =>
  apiRequest({ method: "POST", url: `/api/admin/campaigns/${id}/members`, data: { email } });

export const removeAdminCampaignMember = (id: number, userId: string): Promise<AdminCampaignDetail> =>
  apiRequest({ method: "DELETE", url: `/api/admin/campaigns/${id}/members/${userId}` });

export const getAdminArtist = (id: number): Promise<AdminArtist> =>
  apiRequest({ method: "GET", url: `/api/admin/artists/${id}` });

export const createAdminArtist = (data: AdminArtistInput): Promise<AdminArtist> =>
  apiRequest({ method: "POST", url: "/api/admin/artists", data });

export const updateAdminArtist = (
  id: number,
  data: Partial<AdminArtistInput>,
): Promise<AdminArtist> =>
  apiRequest({ method: "PATCH", url: `/api/admin/artists/${id}`, data });

export const getAdminAuditLog = (params: AdminListParams): Promise<AdminPage<AdminAuditEntry>> =>
  apiRequest({ method: "GET", url: "/api/admin/audit-log", params });
