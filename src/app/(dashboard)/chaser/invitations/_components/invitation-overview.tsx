"use client";

import { CalendarClock, Loader2, MoreHorizontal, Send } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import type { InvitationComposer } from "@/hooks/chaser/use-invitation-composer";
import { formatInvitationDate } from "@/lib/mailer/invitation-template";
import { cardClassName } from "../../_components/field-classes";
import { CancelInvitationDialog } from "./cancel-invitation-dialog";
import { InvitationAutomations } from "./invitation-automations";
import { InvitationEmailLinks } from "./invitation-email-links";
import { InvitationGuests } from "./invitation-guests";
import { InvitationHeader } from "./invitation-header";
import { GuestSheetField, InvitationSetup } from "./invitation-setup";
import { SendNowDialog } from "./send-now-dialog";

/** A draft's setup, or a scheduled invitation's guests and what they're sent. */
export function InvitationOverview({ composer, disabled }: { composer: InvitationComposer; disabled: boolean }) {
  const [isCancelOpen, setIsCancelOpen] = useState(false);
  const [isChangingSheet, setIsChangingSheet] = useState(false);
  const { status, saved } = composer;
  const isDraft = status === "draft";
  const isScheduled = status === "scheduled";
  const blocked = composer.missing ?? undefined;

  const save = () => {
    composer.save();
    setIsChangingSheet(false);
  };
  const keepSheet = () => {
    composer.setSheetUrl(saved!.sheet_url);
    setIsChangingSheet(false);
  };

  return (
    <div className="space-y-4">
      <InvitationHeader
        backHref="/chaser/invitations"
        backLabel="Back to invitations"
        title={composer.invitation.title || "New invitation"}
        subtitle={saved ? `${saved.project.title} · ${formatInvitationDate(saved.event_date)}` : undefined}
        status={status}
      >
        {(isDraft || composer.hasUnsavedChanges) && (
          <Button type="button" variant={isDraft ? "outline" : "default"} disabled={disabled || !!blocked} title={blocked} onClick={save}>
            {composer.isSaving && <Loader2 className="size-4 animate-spin" />}
            {isDraft ? "Save draft" : "Save changes"}
          </Button>
        )}
        {isDraft && (
          <>
            <Button type="button" variant="outline" disabled={disabled || !!blocked} title={blocked} onClick={composer.schedule}>
              {composer.isScheduling ? <Loader2 className="size-4 animate-spin" /> : <CalendarClock className="size-4" />}
              Schedule
            </Button>
            <Button type="button" disabled={disabled || !!blocked} title={blocked} onClick={composer.sendNow.ask}>
              <Send className="size-4" />
              Send now
            </Button>
          </>
        )}
        {isScheduled && (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button type="button" variant="ghost" size="icon" disabled={disabled} aria-label="More actions">
                <MoreHorizontal />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-48">
              <DropdownMenuItem onSelect={() => setIsChangingSheet(true)}>Change guest sheet</DropdownMenuItem>
              <DropdownMenuItem variant="destructive" onSelect={() => setIsCancelOpen(true)}>
                Cancel invitation
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        )}
      </InvitationHeader>

      {isDraft && <InvitationSetup composer={composer} disabled={disabled} />}

      {isScheduled && (isChangingSheet || composer.sheetUrl.trim() !== saved?.sheet_url) && (
        <div className={`${cardClassName} flex flex-wrap items-start gap-2`}>
          <div className="min-w-0 flex-1">
            <GuestSheetField composer={composer} disabled={disabled} />
          </div>
          <Button type="button" variant="ghost" className="mt-6 h-10" disabled={disabled} onClick={keepSheet}>
            Keep current sheet
          </Button>
        </div>
      )}

      {saved && !isDraft ? (
        <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-[minmax(0,1fr)_20rem]">
          <InvitationGuests invitation={saved} guestSync={composer.guestSync} />
          <div className="space-y-4">
            <InvitationEmailLinks invitationError={composer.invitationError} />
            <InvitationAutomations invitation={saved} />
          </div>
        </div>
      ) : (
        <InvitationEmailLinks invitationError={composer.invitationError} />
      )}

      <SendNowDialog sendNow={composer.sendNow} />
      <CancelInvitationDialog
        open={isCancelOpen}
        onOpenChange={setIsCancelOpen}
        isCancelling={composer.isCancelling}
        onConfirm={() => {
          composer.cancel();
          setIsCancelOpen(false);
        }}
      />
    </div>
  );
}
