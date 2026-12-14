"use client";

import { ArrowLeft, CalendarClock, FlaskConical, HeartHandshake, Loader2, Palette, PencilLine } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useInvitationComposer } from "@/hooks/chaser/use-invitation-composer";
import { cn } from "@/lib/utils";
import { FlowEditorSkeleton } from "../../_components/chaser-skeletons";
import { AppreciationPanel } from "./appreciation-panel";
import { InvitationDesignPanel } from "./invitation-design-panel";
import { InvitationForm } from "./invitation-form";
import { InvitationGuests } from "./invitation-guests";
import { InvitationPreview } from "./invitation-preview";
import { InvitationSetup } from "./invitation-setup";
import { InvitationStatusBadge } from "./invitation-status-badge";

type ComposerView = "content" | "design" | "appreciation";

function CancelDialog({ open, onOpenChange, onConfirm, isCancelling }: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onConfirm: () => void;
  isCancelling: boolean;
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Cancel this invitation?</DialogTitle>
          <DialogDescription>
            No more invites, thank-yous or reminders go out, and guests&apos; RSVP links stop working. This can&apos;t be undone.
          </DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
            Keep it
          </Button>
          <Button type="button" variant="destructive" disabled={isCancelling} onClick={onConfirm}>
            {isCancelling && <Loader2 className="size-4 animate-spin" />}
            Cancel invitation
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export function InvitationComposer({ invitationId, initialEventId = null }: { invitationId: string | null; initialEventId?: number | null }) {
  const composer = useInvitationComposer(invitationId, initialEventId);
  const [view, setView] = useState<ComposerView>("content");
  const [cancelOpen, setCancelOpen] = useState(false);

  if (composer.isLoading) return <FlowEditorSkeleton />;
  if (composer.isMissing) return <p className="text-[14px] text-zinc-500">This invitation could not be loaded.</p>;

  const { status, saved } = composer;
  const isCancelled = status === "cancelled";
  const disabled = composer.isBusy || isCancelled;
  const blocked = composer.missing ?? undefined;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <Link href="/chaser/invitations" aria-label="Back to invitations" className="rounded-md p-1 text-zinc-500 hover:bg-zinc-100 dark:hover:bg-zinc-800">
            <ArrowLeft className="size-4" />
          </Link>
          <h2 className="truncate text-[16px] font-semibold">{saved ? saved.title : "New invitation"}</h2>
          <InvitationStatusBadge status={status} />
        </div>
        {!isCancelled && (
          <div className="flex flex-wrap items-center gap-2">
            <Button type="button" variant="ghost" disabled={disabled || !!composer.invitationError} title={composer.invitationError ?? undefined} onClick={() => composer.sendTest(view === "appreciation" ? "appreciation" : "invitation")}>
              {composer.isSendingTest ? <Loader2 className="size-4 animate-spin" /> : <FlaskConical className="size-4" />}
              Send test to me
            </Button>
            {status === "scheduled" && (
              <Button type="button" variant="outline" disabled={disabled} onClick={() => setCancelOpen(true)}>
                Cancel invitation
              </Button>
            )}
            <Button type="button" variant="outline" disabled={disabled || !!blocked} title={blocked} onClick={composer.save}>
              {composer.isSaving && <Loader2 className="size-4 animate-spin" />}
              {status === "draft" ? "Save draft" : "Save changes"}
            </Button>
            {status === "draft" && (
              <Button type="button" disabled={disabled || !!blocked} title={blocked} onClick={composer.schedule}>
                {composer.isScheduling ? <Loader2 className="size-4 animate-spin" /> : <CalendarClock className="size-4" />}
                Schedule
              </Button>
            )}
          </div>
        )}
      </div>

      <InvitationSetup composer={composer} disabled={disabled} />

      {saved && status !== "draft" && <InvitationGuests invitation={saved} />}

      <div className="overflow-hidden rounded-xl border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900">
        <div className="flex items-center gap-1 border-b border-zinc-200 px-2 py-1.5 dark:border-zinc-800">
          {(
            [
              { id: "content", label: "Content", icon: PencilLine },
              { id: "design", label: "Design", icon: Palette },
              { id: "appreciation", label: "After the event", icon: HeartHandshake },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setView(tab.id)}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-[13px] font-medium",
                view === tab.id ? "bg-zinc-100 text-zinc-950 dark:bg-zinc-800 dark:text-zinc-50" : "text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100",
              )}
            >
              <tab.icon className="size-4" />
              {tab.label}
            </button>
          ))}
        </div>
        <div className="@container h-[min(760px,80vh)]">
          {view === "design" ? (
            <InvitationDesignPanel mailer={composer} disabled={disabled} onBack={() => setView("content")} />
          ) : view === "appreciation" ? (
            <AppreciationPanel composer={composer} disabled={disabled} />
          ) : (
            <div className="h-full overflow-y-auto @3xl:grid @3xl:grid-cols-2 @3xl:overflow-hidden">
              <div className="@3xl:overflow-y-auto @3xl:border-r @3xl:border-border">
                <InvitationForm mailer={composer} disabled={disabled} />
              </div>
              <div className="flex flex-col border-t border-border @3xl:min-h-0 @3xl:border-t-0">
                <InvitationPreview mailer={composer} className="h-[520px] @3xl:h-full @3xl:min-h-0" />
              </div>
            </div>
          )}
        </div>
      </div>

      <CancelDialog
        open={cancelOpen}
        onOpenChange={setCancelOpen}
        isCancelling={composer.isCancelling}
        onConfirm={() => {
          composer.cancel();
          setCancelOpen(false);
        }}
      />
    </div>
  );
}
