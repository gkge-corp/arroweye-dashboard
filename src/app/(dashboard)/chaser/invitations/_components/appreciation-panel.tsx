"use client";

import { useState } from "react";
import {
  CountedTextarea,
  eventFieldClassName,
  FieldLabel,
} from "@/app/(dashboard)/schedule/component/event-fields";
import { Input } from "@/components/ui/input";
import type { InvitationComposer } from "@/hooks/chaser/use-invitation-composer";
import type { PreviewPart } from "@/lib/mailer/design-parts";
import type { AppreciationContent } from "@/types/chaser-invitations";

import { DesignControls } from "./design-controls";
import { EmailPreviewFrame } from "./email-preview-frame";
import { EmailSectionBar, type EmailSection } from "./email-section-bar";
import { ImagePicker } from "./invitation-form";

type LineField = Exclude<keyof AppreciationContent, "message">;

const LINES: { key: LineField; label: string; placeholder?: string }[] = [
  { key: "kicker", label: "Script line" },
  { key: "title", label: "Title" },
  { key: "eyebrow", label: "Small heading" },
  { key: "heading", label: "Heading" },
];

const GALLERY_LINES: { key: LineField; label: string; placeholder?: string }[] =
  [
    {
      key: "galleryUrl",
      label: "Photos link",
      placeholder: "https://… (leave empty to hide the button)",
    },
    { key: "buttonLabel", label: "Button text" },
    { key: "galleryLabel", label: "Label above the button" },
    { key: "galleryNote", label: "Note under the button" },
  ];

/** The thank-you guests who accepted get after the event; its timing lives in the Appreciation automation. */
export function AppreciationPanel({
  composer,
  disabled,
}: {
  composer: InvitationComposer;
  disabled: boolean;
}) {
  const { appreciation, updateAppreciation } = composer;
  const [section, setSection] = useState<EmailSection>("copy");
  const [selectedPart, setSelectedPart] = useState<PreviewPart | null>(null);

  const line = ({
    key,
    label,
    placeholder,
  }: {
    key: LineField;
    label: string;
    placeholder?: string;
  }) => (
    <div key={key}>
      <FieldLabel htmlFor={`appreciation-${key}`}>{label}</FieldLabel>
      <Input
        id={`appreciation-${key}`}
        value={appreciation[key]}
        placeholder={placeholder}
        maxLength={200}
        disabled={disabled}
        onChange={(event) => updateAppreciation(key, event.target.value)}
        className={eventFieldClassName}
      />
    </div>
  );

  return (
    <div className="h-full overflow-y-auto @3xl:grid @3xl:grid-cols-2 @3xl:overflow-hidden">
      <div className="@3xl:overflow-y-auto @3xl:border-r @3xl:border-border">
        <EmailSectionBar
          section={section}
          onSectionChange={setSection}
          resetLabel={section === "copy" ? "Reset" : "Match the invitation"}
          resetDisabled={
            disabled ||
            (section === "design" && !composer.hasOwnAppreciationDesign)
          }
          onReset={
            section === "copy"
              ? composer.resetAppreciation
              : composer.resetAppreciationDesign
          }
        />
        {section === "copy" ? (
          <div className="flex flex-col gap-4 px-4 py-4">
            <p className="text-[12px] text-zinc-500">
              Sent the day after the event to guests who accepted.
            </p>
            {LINES.map(line)}
            <ImagePicker
              label="Image under the header"
              image={composer.appreciationImage}
              onPick={composer.pickAppreciationImage}
              onRemove={composer.removeAppreciationImage}
              disabled={disabled}
            />
            <CountedTextarea
              id="appreciation-message"
              name="message"
              label="Message (a blank line starts a new paragraph)"
              value={appreciation.message}
              maxLength={2000}
              disabled={disabled}
              onChange={(event) =>
                updateAppreciation("message", event.target.value)
              }
            />
            {GALLERY_LINES.map(line)}
          </div>
        ) : (
          <>
            {!composer.hasOwnAppreciationDesign && (
              <p className="px-4 pt-3 text-[12px] text-zinc-500">
                Uses the invitation&apos;s design until you change something
                here.
              </p>
            )}
            <DesignControls
              email="appreciation"
              design={composer.appreciationDesign}
              onChange={composer.updateAppreciationDesign}
              disabled={disabled}
              selectedPart={selectedPart}
              onSelectPart={setSelectedPart}
            />
          </>
        )}
      </div>
      <div className="flex flex-col border-t border-border @3xl:min-h-0 @3xl:border-t-0">
        <EmailPreviewFrame
          composer={composer}
          email="appreciation"
          selectedPart={section === "design" ? selectedPart : null}
          onSelectPart={section === "design" ? setSelectedPart : undefined}
        />
      </div>
    </div>
  );
}
