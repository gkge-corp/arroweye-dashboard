"use client";

import { format, parseISO } from "date-fns";
import type { FlowInvitation } from "@/types/automations";
import { labelClassName } from "../../_components/field-classes";
import { OptionSelect } from "../../_components/option-select";
import { MissingHint } from "./missing-hint";

interface EventFieldProps {
  invitations: FlowInvitation[];
  value: string;
  onChange: (invitationId: string) => void;
}

export function EventField({ invitations, value, onChange }: EventFieldProps) {
  return (
    <div className="space-y-1">
      <div className="flex items-baseline justify-between gap-2">
        <span className={labelClassName}>Event</span>
        <MissingHint
          label="Not seeing an event?"
          explanation="Event automations email the guests on an invitation, so only upcoming events with an invitation are listed. Create one and the event shows up here."
          href="/chaser/invitations/new"
          action="Create an invitation"
        />
      </div>
      <OptionSelect
        value={value}
        onChange={onChange}
        options={invitations.map((invitation) => ({
          value: invitation.id,
          label: `${invitation.title} · ${format(parseISO(invitation.event_date), "d MMM")}`,
        }))}
        placeholder={invitations.length ? "Pick an event" : "No upcoming events"}
        disabled={!invitations.length}
        aria-label="Event"
      />
    </div>
  );
}
