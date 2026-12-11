import apiRequest from "@/Server/Api";
import type { EmailPreview, FlowCatalog, FlowTemplate, FlowDetail, FlowGraph, FlowList, FlowRun, FlowSummary, FlowTestResult } from "@/types/automations";

const BASE = "/api/chaser/flows";

export const getFlowCatalog = () => apiRequest<FlowCatalog>({ method: "GET", url: `${BASE}/catalog` });

export const getFlows = () => apiRequest<FlowList>({ method: "GET", url: BASE });

export const getFlowTemplates = () => apiRequest<FlowTemplate[]>({ method: "GET", url: `${BASE}/templates` });

export const createFlow = (input: { campaign_id: number; name: string; template_id: string }) =>
  apiRequest<FlowSummary>({ method: "POST", url: BASE, data: input });

export const duplicateFlow = (id: string, input: { campaign_id: number }) =>
  apiRequest<FlowSummary>({ method: "POST", url: `${BASE}/${id}/duplicate`, data: input });

export const getFlow = (id: string) =>
  apiRequest<FlowDetail>({ method: "GET", url: `${BASE}/${id}`, skipErrorHandling: true });

export const updateFlow = (id: string, input: { name?: string; campaign_id?: number; graph?: FlowGraph }) =>
  apiRequest<FlowDetail>({ method: "PATCH", url: `${BASE}/${id}`, data: input });

export const publishFlow = (id: string) => apiRequest<FlowDetail>({ method: "POST", url: `${BASE}/${id}/publish` });

export const pauseFlow = (id: string) => apiRequest<FlowDetail>({ method: "POST", url: `${BASE}/${id}/pause` });

export const resumeFlow = (id: string) => apiRequest<FlowDetail>({ method: "POST", url: `${BASE}/${id}/resume` });

export const deleteFlow = (id: string) => apiRequest<void>({ method: "DELETE", url: `${BASE}/${id}` });

export const testFlow = (id: string, taskId?: string) =>
  apiRequest<FlowTestResult>({ method: "POST", url: `${BASE}/${id}/test`, data: { task_id: taskId } });

export const previewEmail = (id: string, input: { template: string; task_id?: string }) =>
  apiRequest<EmailPreview>({ method: "POST", url: `${BASE}/${id}/preview-email`, data: input });

export const getFlowRuns = (id: string) => apiRequest<FlowRun[]>({ method: "GET", url: `${BASE}/${id}/runs` });
