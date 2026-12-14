"use client";

import { useMemo } from "react";

import { useIframeDocument } from "@/hooks/use-iframe-document";
import type { InvitationComposer } from "@/hooks/chaser/use-invitation-composer";
import { renderInvitationHtml } from "@/lib/mailer/invitation-template";
import { cn } from "@/lib/utils";

type Mailer = InvitationComposer;

const PREVIEW_LINKS = { accept: "#", decline: "#" };

/** Renders the same HTML guests receive; only the links and image source differ. */
export function InvitationPreview({
  mailer,
  className,
}: {
  mailer: Mailer;
  className?: string;
}) {
  const html = useMemo(
    () =>
      renderInvitationHtml({
        fields: mailer.invitation,
        links: PREVIEW_LINKS,
        imageSrc: mailer.image?.previewUrl,
        footerImageSrc: mailer.footerImage?.previewUrl,
      }),
    [mailer.invitation, mailer.image?.previewUrl, mailer.footerImage?.previewUrl],
  );

  const iframeRef = useIframeDocument(html);

  return (
    <iframe
      ref={iframeRef}
      title="Invitation preview"
      // Same origin so the local image preview loads; scripts stay disabled.
      sandbox="allow-same-origin"
      className={cn("h-full min-h-[420px] w-full border-0", className)}
      style={{ background: mailer.design.pageBackground }}
    />
  );
}
