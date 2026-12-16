"use client";

import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import type { SendNowState } from "@/hooks/chaser/use-send-now";

function describe(guestCount: number | null) {
  if (guestCount === null) return "Reading the guest sheet…";
  if (guestCount === 0) return "Everyone on the sheet is already marked as invited, or it has no guests yet.";
  return `This emails ${guestCount} guest${guestCount === 1 ? "" : "s"} now. It can't be undone. Guests you add to the sheet later are invited automatically.`;
}

export function SendNowDialog({ sendNow }: { sendNow: SendNowState }) {
  const { isOpen, guestCount, isSending, sentSoFar } = sendNow;

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && !isSending && sendNow.close()}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="text-[16px]">Send the invitation now?</DialogTitle>
          <DialogDescription className="text-[13px]">{describe(guestCount)}</DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <Button variant="outline" size="lg" disabled={isSending} onClick={sendNow.close}>
            Cancel
          </Button>
          <Button size="lg" disabled={isSending || !guestCount} onClick={sendNow.confirm}>
            {isSending && <Loader2 className="animate-spin" />}
            {isSending ? `Sent ${sentSoFar} of ${guestCount}` : "Send now"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
