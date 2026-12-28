import apiRequest from "@/Server/Api";
import type {
  CanopyMe,
  CanopyMemberList,
  CanopyNewTenancy,
  CanopyRegisterAfterSync,
  CanopyRegisterChoice,
  CanopyRegisterStatus,
  CanopyRole,
  CanopyTenancy,
  CanopyTenancyFields,
  CanopyTenancyList,
} from "@/types/canopy";

export const getCanopyMe = () =>
  apiRequest<CanopyMe>({ method: "GET", url: "/api/canopy/me", skipErrorHandling: true });

export const getCanopyMembers = () => apiRequest<CanopyMemberList>({ method: "GET", url: "/api/canopy/members" });

export const addCanopyMember = (input: { email: string; role: CanopyRole }) =>
  apiRequest<{ user_id: string; role: CanopyRole }>({ method: "POST", url: "/api/canopy/members", data: input });

export const updateCanopyMemberRole = ({ userId, role }: { userId: string; role: CanopyRole }) =>
  apiRequest<{ user_id: string; role: CanopyRole }>({
    method: "PATCH",
    url: `/api/canopy/members/${userId}`,
    data: { role },
  });

export const removeCanopyMember = (userId: string) =>
  apiRequest<{ removed: boolean }>({ method: "DELETE", url: `/api/canopy/members/${userId}` });

export const getCanopyTenancies = () => apiRequest<CanopyTenancyList>({ method: "GET", url: "/api/canopy/tenancies" });

export const addCanopyTenancy = (input: CanopyNewTenancy) =>
  apiRequest<CanopyTenancy>({ method: "POST", url: "/api/canopy/tenancies", data: input });

export const editCanopyTenancy = ({ id, changes }: { id: number; changes: Partial<CanopyTenancyFields> }) =>
  apiRequest<CanopyTenancy>({ method: "PATCH", url: `/api/canopy/tenancies/${id}`, data: changes });

export const syncCanopyTenancies = () => apiRequest<{ failed: boolean }>({ method: "POST", url: "/api/canopy/tenancies/sync" });

export const getCanopyRegister = () => apiRequest<CanopyRegisterStatus>({ method: "GET", url: "/api/canopy/register" });

export const connectCanopyRegister = (sheetUrl: string) =>
  apiRequest<CanopyRegisterAfterSync>({ method: "PUT", url: "/api/canopy/register", data: { sheet_url: sheetUrl } });

/** Connects whichever of the maintenance log, revenue and expense tabs the workbook holds. */
export const connectCanopySource = (sheetUrl: string) =>
  apiRequest<CanopyRegisterAfterSync>({ method: "PUT", url: "/api/canopy/register/sources", data: { sheet_url: sheetUrl } });

export const disconnectCanopyRegister = () => apiRequest<CanopyRegisterStatus>({ method: "DELETE", url: "/api/canopy/register" });

export const syncCanopyRegister = () => apiRequest<CanopyRegisterAfterSync>({ method: "POST", url: "/api/canopy/register/sync" });

export const resolveCanopyRegisterIssue = ({ issueId, keep }: { issueId: number; keep: CanopyRegisterChoice }) =>
  apiRequest<CanopyRegisterAfterSync>({ method: "POST", url: `/api/canopy/register/issues/${issueId}/resolve`, data: { keep } });
