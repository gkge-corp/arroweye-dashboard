"use client";

import { useState } from "react";
import type { InvitationComposer } from "@/hooks/chaser/use-invitation-composer";
import { DesignControls } from "./design-controls";
import { EmailSectionBar, type EmailSection } from "./email-section-bar";
import { InvitationForm } from "./invitation-form";
import { InvitationPreview } from "./invitation-preview";

/** The invitation email: its copy or its design beside a live preview. */
export function InvitationPanel({
  composer,
  disabled,
}: {
  composer: InvitationComposer;
  disabled: boolean;
}) {
  const [section, setSection] = useState<EmailSection>("copy");

  return (
    <div className="h-full overflow-y-auto @3xl:grid @3xl:grid-cols-2 @3xl:overflow-hidden">
      <div className="@3xl:overflow-y-auto @3xl:border-r @3xl:border-border">
        <EmailSectionBar
          section={section}
          onSectionChange={setSection}
          resetLabel={section === "design" ? "Reset to default" : undefined}
          resetDisabled={disabled}
          onReset={composer.resetDesign}
        />
        {section === "copy" ? (
          <InvitationForm mailer={composer} disabled={disabled} />
        ) : (
          <DesignControls
            design={composer.design}
            onChange={composer.updateDesign}
            disabled={disabled}
          />
        )}
      </div>
      <div className="flex flex-col border-t border-border @3xl:min-h-0 @3xl:border-t-0">
        <InvitationPreview
          mailer={composer}
          className="h-[520px] @3xl:h-full @3xl:min-h-0"
        />
      </div>
    </div>
  );
}
