"use client";

import { MoreHorizontal } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import type { GuestEmail, InvitationGuest } from "@/types/chaser-invitations";

export interface GuestSendOptions {
  canInvite: boolean;
  canRemind: boolean;
  canThank: boolean;
  onSend: (email: GuestEmail, addresses: string[], resend?: boolean) => void;
}

export function GuestSendMenu({ guest, canInvite, canRemind, canThank, onSend }: GuestSendOptions & { guest: InvitationGuest }) {
  const showInvite = canInvite && guest.rsvp !== "declined";
  const showRemind = canRemind && guest.rsvp === "accepted";
  const showThank = canThank && guest.rsvp === "accepted";
  if (!showInvite && !showRemind && !showThank) return null;

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon-sm" aria-label={`Send to ${guest.email}`}>
          <MoreHorizontal />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-48">
        {showInvite && (
          <DropdownMenuItem onSelect={() => onSend("invitation", [guest.email], !!guest.invited_at)}>
            {guest.invited_at ? "Send invitation again" : "Send invitation"}
          </DropdownMenuItem>
        )}
        {showRemind && (
          <DropdownMenuItem onSelect={() => onSend("reminder", [guest.email], !!guest.reminded_at)}>
            {guest.reminded_at ? "Send reminder again" : "Send reminder"}
          </DropdownMenuItem>
        )}
        {showThank && (
          <DropdownMenuItem onSelect={() => onSend("appreciation", [guest.email], !!guest.thanked_at)}>
            {guest.thanked_at ? "Send thank-you again" : "Send thank-you"}
          </DropdownMenuItem>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
