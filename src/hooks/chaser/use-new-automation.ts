"use client";

import { useState } from "react";
import type { FlowInvitation, FlowProject, FlowTemplate, NewFlowInput } from "@/types/automations";

export const TEMPLATE_GROUPS = [
  { scope: "task", label: "Tasks" },
  { scope: "weekly", label: "Schedules" },
  { scope: "guest", label: "Events" },
] as const;

export type TemplateGroup = (typeof TEMPLATE_GROUPS)[number]["scope"];

interface NewAutomationOptions {
  projects: FlowProject[];
  invitations: FlowInvitation[];
  templates: FlowTemplate[];
}

const onlyId = (items: { id: string | number }[]) => (items.length === 1 ? String(items[0].id) : "");

export function useNewAutomation({ projects, invitations, templates }: NewAutomationOptions) {
  const [name, setName] = useState("");
  const [group, setGroup] = useState<TemplateGroup>(projects.length ? "task" : "guest");
  const [templateId, setTemplateId] = useState("");
  const [projectId, setProjectId] = useState(onlyId(projects));
  const [invitationId, setInvitationId] = useState(onlyId(invitations));

  const groupTemplates = templates.filter((template) => template.scope === group);
  const template = groupTemplates.find((item) => item.id === templateId) ?? groupTemplates[0];
  const isEvent = group === "guest";
  const invitation = invitations.find((item) => item.id === invitationId);
  const campaignId = isEvent ? invitation?.project.id : Number(projectId);

  // A blank name takes the template's name.
  const input: NewFlowInput | null =
    template && campaignId
      ? {
          campaign_id: campaignId,
          name: name.trim() || template.name,
          template_id: template.id,
          invitation_id: isEvent ? invitationId : undefined,
        }
      : null;

  return {
    name,
    setName,
    group,
    setGroup,
    groupTemplates,
    template,
    setTemplateId,
    isEvent,
    projectId,
    setProjectId,
    invitationId,
    setInvitationId,
    input,
  };
}
