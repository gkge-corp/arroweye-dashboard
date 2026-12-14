"use client";

import { useState } from "react";

import type { DesignColorKey } from "@/lib/mailer/invitation-design";
import type { InvitationDesign } from "@/types/mailer";

import { CornersInput, SidesInput } from "./design-box-input";

const HEX_PATTERN = /^#[0-9a-f]{6}$/i;

type DesignControl =
  | { type: "color"; key: DesignColorKey; label: string }
  | { type: "sides"; key: "cardBorder" | "heroBorder"; label: string }
  | { type: "corners"; key: "cardRadius"; label: string };

const DESIGN_SECTIONS: { title: string; controls: DesignControl[] }[] = [
  {
    title: "Page",
    controls: [{ type: "color", key: "pageBackground", label: "Background" }],
  },
  {
    title: "Card",
    controls: [
      { type: "color", key: "cardBackground", label: "Background" },
      { type: "color", key: "cardBorderColor", label: "Border colour" },
      { type: "sides", key: "cardBorder", label: "Border width" },
      { type: "corners", key: "cardRadius", label: "Corner radius" },
    ],
  },
  {
    title: "Header",
    controls: [
      { type: "color", key: "heroBackground", label: "Background" },
      { type: "color", key: "heroTextColor", label: "Title" },
      { type: "color", key: "accentColor", label: "Tagline & date" },
      { type: "color", key: "heroBorderColor", label: "Frame colour" },
      { type: "sides", key: "heroBorder", label: "Frame width" },
    ],
  },
  {
    title: "Response",
    controls: [
      { type: "color", key: "headingColor", label: "Heading" },
      { type: "color", key: "buttonColor", label: "Button" },
      { type: "color", key: "buttonTextColor", label: "Button text" },
    ],
  },
];

function ColorField({
  id,
  label,
  value,
  disabled,
  onChange,
}: {
  id: string;
  label: string;
  value: string;
  disabled: boolean;
  onChange: (value: string) => void;
}) {
  // Holds a half-typed hex until it's valid; the saved colour shows otherwise.
  const [typed, setTyped] = useState<string | null>(null);

  return (
    <div className="flex items-center justify-between gap-3">
      <label htmlFor={id} className="text-sm text-foreground">
        {label}
      </label>
      <div className="flex h-9 items-center gap-2 rounded-lg border border-border px-2">
        <input
          type="color"
          aria-label={`${label} colour picker`}
          value={value}
          disabled={disabled}
          onChange={(event) => onChange(event.target.value)}
          className="size-6 cursor-pointer rounded border-0 bg-transparent p-0 disabled:cursor-not-allowed"
        />
        <input
          id={id}
          value={typed !== null && !HEX_PATTERN.test(typed) ? typed : value}
          disabled={disabled}
          maxLength={7}
          spellCheck={false}
          onChange={(event) => {
            const next = event.target.value.trim();
            setTyped(next);
            if (HEX_PATTERN.test(next)) onChange(next.toLowerCase());
          }}
          onBlur={() => setTyped(null)}
          className="w-[4.5rem] bg-transparent font-mono text-xs uppercase outline-none"
        />
      </div>
    </div>
  );
}

type DesignChange = <K extends keyof InvitationDesign>(
  key: K,
  value: InvitationDesign[K],
) => void;

function DesignControlField({
  control,
  design,
  onChange,
  disabled,
}: {
  control: DesignControl;
  design: InvitationDesign;
  onChange: DesignChange;
  disabled: boolean;
}) {
  switch (control.type) {
    case "color":
      return (
        <ColorField
          id={`design-${control.key}`}
          label={control.label}
          value={design[control.key]}
          disabled={disabled}
          onChange={(value) => onChange(control.key, value)}
        />
      );
    case "sides":
      return (
        <SidesInput
          label={control.label}
          value={design[control.key]}
          disabled={disabled}
          onChange={(value) => onChange(control.key, value)}
        />
      );
    case "corners":
      return (
        <CornersInput
          label={control.label}
          value={design[control.key]}
          disabled={disabled}
          onChange={(value) => onChange(control.key, value)}
        />
      );
  }
}

/** Colour, border and corner controls for one email's design. */
export function DesignControls({
  design,
  onChange,
  disabled,
}: {
  design: InvitationDesign;
  onChange: DesignChange;
  disabled: boolean;
}) {
  return (
    <div className="flex flex-col divide-y divide-border">
      {DESIGN_SECTIONS.map((section) => (
        <section key={section.title} className="flex flex-col gap-3 px-4 py-3">
          <h3 className="text-[11px] font-medium uppercase tracking-wide text-muted-foreground">
            {section.title}
          </h3>
          {section.controls.map((control) => (
            <DesignControlField
              key={control.key}
              control={control}
              design={design}
              onChange={onChange}
              disabled={disabled}
            />
          ))}
        </section>
      ))}
    </div>
  );
}
