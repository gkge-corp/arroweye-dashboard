import type { OrgRole } from "@/lib/org-role";

export interface CampaignDetailUser {
  id: string;
  initials: string;
  fullname: string;
  staff_email: string;
  role: OrgRole | null;
  receives_reports: boolean;
  last_login: any;
  member_since: any;
}

export type AddCampaignUserFormData = {
  email: string;
  business_id: string;
  role: string;
  receives_reports: boolean;
  fullname: string;
  project_id: any;
};

export type AddCampaignUserErrors = {
  email: string;
  business_id: string;
  role: string;
  fullname: string;
};
