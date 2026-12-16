"use client";

import { useSearchParams } from "next/navigation";
import { useInvitationComposer } from "@/hooks/chaser/use-invitation-composer";
import { FlowEditorSkeleton } from "../../_components/chaser-skeletons";
import { InvitationEmailEditor } from "./invitation-email-editor";
import { InvitationOverview } from "./invitation-overview";

/** The emails open with ?email=, not a route of their own, so unsaved changes survive going back and forth. */
export function InvitationComposer({ invitationId, initialEventId = null }: { invitationId: string | null; initialEventId?: number | null }) {
  const composer = useInvitationComposer(invitationId, initialEventId);
  const email = useSearchParams()?.get("email");

  if (composer.isLoading) return <FlowEditorSkeleton />;
  if (composer.isMissing) return <p className="text-[14px] text-zinc-500">This invitation could not be loaded.</p>;

  const disabled = composer.isBusy || composer.status === "cancelled";
  if (email === "invitation" || email === "appreciation") return <InvitationEmailEditor composer={composer} email={email} disabled={disabled} />;
  return <InvitationOverview composer={composer} disabled={disabled} />;
}
