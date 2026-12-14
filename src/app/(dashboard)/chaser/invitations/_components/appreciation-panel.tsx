"use client";

import { RotateCcw } from "lucide-react";
import { useState } from "react";
import {
  CountedTextarea,
  eventFieldClassName,
  FieldLabel,
} from "@/app/(dashboard)/schedule/component/event-fields";
import { Input } from "@/components/ui/input";
import { useAppreciationPreview } from "@/hooks/chaser/use-appreciation-preview";
import type { InvitationComposer } from "@/hooks/chaser/use-invitation-composer";
import { useIframeDocument } from "@/hooks/use-iframe-document";
import { cn } from "@/lib/utils";
import type { AppreciationContent } from "@/types/chaser-invitations";

import { DesignControls } from "./invitation-design-panel";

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

function AppreciationPreview({ composer }: { composer: InvitationComposer }) {
  const preview = useAppreciationPreview(composer);
  const iframeRef = useIframeDocument(preview.html);

  if (preview.isError)
    return (
      <p className="p-4 text-[13px] text-zinc-500">
        The preview couldn&apos;t be loaded.
      </p>
    );
  return (
    <iframe
      ref={iframeRef}
      title="Appreciation preview"
      sandbox="allow-same-origin"
      className="h-[520px] w-full border-0 @3xl:h-full @3xl:min-h-0"
      style={{ background: composer.appreciationDesign.pageBackground }}
    />
  );
}

/** The thank-you guests who accepted get after the event; its timing lives in the Appreciation automation. */
export function AppreciationPanel({
  composer,
  disabled,
}: {
  composer: InvitationComposer;
  disabled: boolean;
}) {
  const { appreciation, updateAppreciation } = composer;
  const [section, setSection] = useState<"copy" | "design">("copy");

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
        <div className="flex items-center justify-between gap-2 border-b border-border px-4 py-2 text-[12px] text-zinc-500">
          <div className="flex items-center gap-1">
            {(["copy", "design"] as const).map((id) => (
              <button
                key={id}
                type="button"
                aria-pressed={section === id}
                onClick={() => setSection(id)}
                className={cn(
                  "rounded-md px-2.5 py-1 text-[12px] font-medium capitalize transition-colors",
                  section === id
                    ? "bg-zinc-100 text-zinc-950 dark:bg-zinc-800 dark:text-zinc-50"
                    : "text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100",
                )}
              >
                {id}
              </button>
            ))}
          </div>
          {section === "copy" ? (
            <button
              type="button"
              disabled={disabled}
              onClick={composer.resetAppreciation}
              className="inline-flex items-center gap-1 font-medium text-primary hover:underline disabled:opacity-40"
            >
              <RotateCcw className="size-3.5" />
              Reset
            </button>
          ) : (
            <button
              type="button"
              disabled={disabled || !composer.hasOwnAppreciationDesign}
              onClick={composer.resetAppreciationDesign}
              className="inline-flex items-center gap-1 font-medium text-primary hover:underline disabled:opacity-40"
            >
              <RotateCcw className="size-3.5" />
              Match the invitation
            </button>
          )}
        </div>
        {section === "copy" ? (
          <div className="flex flex-col gap-4 px-4 py-4">
            <p className="text-[12px] text-zinc-500">
              Sent the day after the event to guests who accepted.
            </p>
            {LINES.map(line)}
            <CountedTextarea
              id="appreciation-message"
              name="message"
              label="Message (a blank line starts a new paragraph)"
              value={appreciation.message}
              maxLength={2000}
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
              design={composer.appreciationDesign}
              onChange={composer.updateAppreciationDesign}
              disabled={disabled}
            />
          </>
        )}
      </div>
      <div className="flex flex-col border-t border-border @3xl:min-h-0 @3xl:border-t-0">
        <AppreciationPreview composer={composer} />
      </div>
    </div>
  );
}
