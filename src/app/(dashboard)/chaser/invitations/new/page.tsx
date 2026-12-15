"use client";

import { useSearchParams } from "next/navigation";
import { Suspense } from "react";
import { ChaserHeader } from "../../_components/chaser-header";
import { InvitationComposer } from "../_components/invitation-composer";

function NewInvitation() {
  const eventId = Number(useSearchParams()?.get("event")) || null;
  return <InvitationComposer invitationId={null} initialEventId={eventId} />;
}

export default function NewInvitationPage() {
  return (
    <>
      <ChaserHeader />
      <Suspense>
        <NewInvitation />
      </Suspense>
    </>
  );
}
