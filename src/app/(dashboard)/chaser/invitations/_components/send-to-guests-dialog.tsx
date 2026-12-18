"use client";

import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import type { GuestEmailsState } from "@/hooks/chaser/use-guest-emails";
import type { GuestEmail, SendToGuestsInput } from "@/types/chaser-invitations";

const EMAIL_NAMES: Record<GuestEmail, string> = { invitation: "invitation", reminder: "reminder", appreciation: "thank-you" };

function describe({ email, guests, resend }: SendToGuestsInput) {
  const to = guests.length === 1 ? guests[0] : `${guests.length} guests`;
  const name = EMAIL_NAMES[email];
  return {
    title: resend ? `Send the ${name} again?` : `Send the ${name}?`,
    description: resend
      ? `${to} already got this ${name}. They'll get a second copy now.`
      : `This emails ${to} now. It can't be undone.`,
  };
}

export function SendToGuestsDialog({ emails }: { emails: GuestEmailsState }) {
  const { pending, isSending, sentSoFar } = emails;
  const text = pending && describe(pending);

  return (
    <Dialog open={pending !== null} onOpenChange={(open) => !open && !isSending && emails.cancel()}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="text-[16px]">{text?.title}</DialogTitle>
          <DialogDescription className="text-[13px] break-words">{text?.description}</DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <Button variant="outline" size="lg" disabled={isSending} onClick={emails.cancel}>
            Cancel
          </Button>
          <Button size="lg" disabled={isSending} onClick={emails.confirm}>
            {isSending && <Loader2 className="animate-spin" />}
            {isSending ? (pending && pending.guests.length > 1 ? `Sent ${sentSoFar} of ${pending.guests.length}` : "Sending") : "Send now"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
