import apiRequest from "@/Server/Api";
import type {
  CanopyFigure,
  CanopyFigureRows,
  CanopyPhoto,
  CanopyPortfolioReport,
  CanopyPropertyReport,
  CanopyReportFilters,
  CanopyTenantProfile,
} from "@/types/canopy-reports";

export const getCanopyPortfolio = (filters: CanopyReportFilters) =>
  apiRequest<CanopyPortfolioReport>({ method: "GET", url: "/api/canopy/reports/portfolio", params: { ...filters } });

export const getCanopyFigureRows = (figure: CanopyFigure, filters: CanopyReportFilters, offset: number) =>
  apiRequest<CanopyFigureRows>({ method: "GET", url: "/api/canopy/reports/rows", params: { ...filters, figure, offset } });

export const getCanopyProperty = (propertyId: number, filters: CanopyReportFilters) =>
  apiRequest<CanopyPropertyReport>({ method: "GET", url: `/api/canopy/properties/${propertyId}`, params: { ...filters } });

export const getCanopyTenant = (tenancyId: number) =>
  apiRequest<CanopyTenantProfile>({ method: "GET", url: `/api/canopy/tenancies/${tenancyId}` });

const photosUrl = (propertyId: number) => `/api/canopy/properties/${propertyId}/photos`;

/** The file goes straight to storage; the API only receives its key. */
export const uploadCanopyPhoto = async (propertyId: number, file: File, caption: string) => {
  const upload = await apiRequest<{ key: string; content_type: string; upload_url: string }>({
    method: "POST",
    url: `${photosUrl(propertyId)}/upload`,
    data: { file_name: file.name },
  });
  const response = await fetch(upload.upload_url, { method: "PUT", headers: { "Content-Type": upload.content_type }, body: file }).catch((cause) => {
    throw new Error("The connection dropped while sending this photo. Try again.", { cause });
  });
  if (!response.ok) throw new Error("This photo couldn't be stored. Try again.");
  return apiRequest<CanopyPhoto>({ method: "POST", url: photosUrl(propertyId), data: { key: upload.key, file_name: file.name, caption } });
};

export const editCanopyPhoto = (propertyId: number, photoId: number, changes: { caption?: string; is_visible?: boolean }) =>
  apiRequest<CanopyPhoto>({ method: "PATCH", url: `${photosUrl(propertyId)}/${photoId}`, data: changes });

export const orderCanopyPhotos = (propertyId: number, ids: number[]) =>
  apiRequest<CanopyPhoto[]>({ method: "PUT", url: `${photosUrl(propertyId)}/order`, data: { ids } });

export const removeCanopyPhoto = (propertyId: number, photoId: number) =>
  apiRequest<{ removed: boolean }>({ method: "DELETE", url: `${photosUrl(propertyId)}/${photoId}` });
