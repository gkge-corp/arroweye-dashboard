"use client";

import { useParams } from "next/navigation";
import { ChaserHeader } from "../../_components/chaser-header";
import { InvitationComposer } from "../_components/invitation-composer";

export default function InvitationPage() {
  const { invitationId } = useParams<{ invitationId: string }>();
  return (
    <>
      <ChaserHeader />
      <InvitationComposer key={invitationId} invitationId={invitationId} />
    </>
  );
}
