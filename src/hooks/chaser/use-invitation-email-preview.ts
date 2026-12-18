"use client";

import { keepPreviousData, useQuery } from "@tanstack/react-query";
import type { InvitationComposer } from "@/hooks/chaser/use-invitation-composer";
import { useDebouncedValue } from "@/hooks/use-debounced-value";
import { previewInvitationEmail, type InvitationEmail } from "@/services/api/chaser-invitations";
import type { InvitationPreviewInput } from "@/types/chaser-invitations";

const PREVIEW_DEBOUNCE_MS = 250;

/** The invitation or appreciation email rendered by Chaser, so the preview is exactly what guests get. */
export function useInvitationEmailPreview(composer: InvitationComposer, email: InvitationEmail) {
  const { design, ...fields } = composer.invitation;
  const input: InvitationPreviewInput = {
    fields,
    design: design ?? null,
    appreciation: composer.appreciation,
    appreciation_design: composer.hasOwnAppreciationDesign ? composer.appreciationDesign : null,
    image_key: null,
    footer_image_key: null,
    appreciation_image_key: null,
    image_src: composer.image?.previewUrl ?? null,
    footer_image_src: composer.footerImage?.previewUrl ?? null,
    appreciation_image_src: composer.appreciationImage?.previewUrl ?? null,
  };
  // A string, so the debounce settles: a fresh object every render would restart it forever.
  const content = useDebouncedValue(JSON.stringify(input), PREVIEW_DEBOUNCE_MS);
  const query = useQuery({
    queryKey: ["chaser", "invitation-email-preview", email, content],
    queryFn: () => previewInvitationEmail(JSON.parse(content) as InvitationPreviewInput, email),
    placeholderData: keepPreviousData,
  });
  return { html: query.data?.html ?? "", isLoading: query.isLoading, isError: query.isLoadingError };
}
