"use client";

import type { InvitationComposer } from "@/hooks/chaser/use-invitation-composer";
import { useInvitationEmailPreview } from "@/hooks/chaser/use-invitation-email-preview";
import { usePreviewPartPicker } from "@/hooks/chaser/use-preview-part-picker";
import { useIframeDocument } from "@/hooks/use-iframe-document";
import type { PreviewPart } from "@/lib/mailer/design-parts";
import type { InvitationEmail } from "@/services/api/chaser-invitations";

const TITLES: Record<InvitationEmail, string> = {
  invitation: "Invitation preview",
  appreciation: "Appreciation preview",
};

/** The email as Chaser renders it for guests; its parts can be clicked while `onSelectPart` is set. */
export function EmailPreviewFrame({
  composer,
  email,
  selectedPart,
  onSelectPart,
}: {
  composer: InvitationComposer;
  email: InvitationEmail;
  selectedPart: PreviewPart | null;
  onSelectPart?: (part: PreviewPart) => void;
}) {
  const preview = useInvitationEmailPreview(composer, email);
  const iframeRef = useIframeDocument(preview.html);
  usePreviewPartPicker(iframeRef, preview.html, selectedPart, onSelectPart);
  const design = email === "invitation" ? composer.design : composer.appreciationDesign;

  if (preview.isError)
    return (
      <p className="p-4 text-[13px] text-zinc-500">
        The preview couldn&apos;t be loaded.
      </p>
    );
  return (
    <iframe
      ref={iframeRef}
      title={TITLES[email]}
      // Same origin so a just-picked image loads and parts can be clicked; scripts stay disabled.
      sandbox="allow-same-origin"
      className="h-[520px] w-full border-0 @3xl:h-full @3xl:min-h-0"
      style={{ background: design.pageBackground }}
    />
  );
}
