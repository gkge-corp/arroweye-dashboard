"use client";

import { keepPreviousData, useQuery } from "@tanstack/react-query";
import type { InvitationComposer } from "@/hooks/chaser/use-invitation-composer";
import { useDebouncedValue } from "@/hooks/use-debounced-value";
import { previewInvitationEmail } from "@/services/api/chaser-invitations";
import type { InvitationContent } from "@/types/chaser-invitations";

const PREVIEW_DEBOUNCE_MS = 400;

/** The appreciation email rendered by Chaser, so the preview is exactly what guests get. */
export function useAppreciationPreview(composer: InvitationComposer) {
  const { design, ...fields } = composer.invitation;
  // A string, so the debounce settles: a fresh object every render would restart it forever.
  const content = useDebouncedValue(
    JSON.stringify({ fields, design: design ?? null, appreciation: composer.appreciation, appreciation_design: composer.hasOwnAppreciationDesign ? composer.appreciationDesign : null, image_key: null, footer_image_key: null }),
    PREVIEW_DEBOUNCE_MS,
  );
  const query = useQuery({
    queryKey: ["chaser", "appreciation-preview", content],
    queryFn: () => previewInvitationEmail(JSON.parse(content) as InvitationContent, "appreciation"),
    placeholderData: keepPreviousData,
  });
  return { html: query.data?.html ?? "", isLoading: query.isLoading, isError: query.isError };
}
