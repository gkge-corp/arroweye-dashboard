"use client";

import type { PreviewPart } from "@/lib/mailer/design-parts";
import {
  FONT_LABELS,
  PADDING_MAX,
  RADIUS_MAX,
  SIZE_LIMITS,
  WEIGHT_LABELS,
  type DesignAlignKey,
  type DesignColorKey,
  type DesignFontKey,
  type DesignPaddingKey,
  type DesignWeightKey,
  type SizeKey,
} from "@/lib/mailer/invitation-design";
import type { InvitationEmail } from "@/services/api/chaser-invitations";
import {
  BUTTON_STYLES,
  DESIGN_ALIGNS,
  DESIGN_FONTS,
  DESIGN_WEIGHTS,
  type ButtonStyle,
  type DesignAlign,
  type InvitationDesign,
} from "@/types/mailer";

import { CornersInput, SidesInput } from "./design-box-input";
import { ChoiceField, ColorField, SelectField, SizeField } from "./design-fields";

type DesignControl =
  | { type: "color"; key: DesignColorKey; label: string }
  | { type: "sides"; key: "cardBorder" | "heroBorder"; label: string }
  | { type: "padding"; key: DesignPaddingKey; label: string }
  | { type: "corners"; key: "cardRadius"; label: string }
  | { type: "font"; key: DesignFontKey; label: string }
  | { type: "size"; key: SizeKey; label: string }
  | { type: "weight"; key: DesignWeightKey; label: string }
  | { type: "align"; key: DesignAlignKey; label: string }
  | { type: "buttonRadius"; key: "buttonRadius"; label: string }
  | { type: "buttonStyle"; key: "buttonStyle" | "secondaryButtonStyle"; label: string };

/** A plain title, or one per email: a part with no title for an email isn't offered for it. */
type PartTitle = string | Partial<Record<InvitationEmail, string>>;

const SHARED_BUTTON_CONTROLS: DesignControl[] = [
  { type: "font", key: "buttonFont", label: "Font" },
  { type: "size", key: "buttonSize", label: "Text size" },
  { type: "weight", key: "buttonWeight", label: "Text weight" },
  { type: "buttonRadius", key: "buttonRadius", label: "Corners" },
];

const BODY_CONTROLS: DesignControl[] = [
  { type: "font", key: "bodyFont", label: "Font" },
  { type: "size", key: "bodySize", label: "Size" },
  { type: "weight", key: "bodyWeight", label: "Weight" },
  { type: "padding", key: "bodyPadding", label: "Padding" },
  { type: "align", key: "bodyAlign", label: "Alignment" },
];

/** Exactly what each clicked part can change; settings shared by both buttons are listed under each. */
const PART_CONTROLS: Record<
  PreviewPart,
  { title: PartTitle; controls: DesignControl[]; shared?: DesignControl[] }
> = {
  page: { title: "Page", controls: [{ type: "color", key: "pageBackground", label: "Background" }] },
  card: {
    title: "Card",
    controls: [
      { type: "color", key: "cardBackground", label: "Background" },
      { type: "color", key: "cardBorderColor", label: "Border colour" },
      { type: "sides", key: "cardBorder", label: "Border width" },
      { type: "corners", key: "cardRadius", label: "Corners" },
    ],
  },
  header: {
    title: "Header",
    controls: [
      { type: "color", key: "heroBackground", label: "Background" },
      { type: "color", key: "heroBorderColor", label: "Frame colour" },
      { type: "sides", key: "heroBorder", label: "Frame width" },
      { type: "padding", key: "heroPadding", label: "Padding" },
      { type: "align", key: "heroAlign", label: "Alignment" },
    ],
  },
  script: {
    title: "Script line",
    controls: [
      { type: "font", key: "scriptFont", label: "Font" },
      { type: "color", key: "accentColor", label: "Colour" },
    ],
  },
  title: {
    title: "Title",
    controls: [
      { type: "font", key: "headingFont", label: "Font" },
      { type: "size", key: "titleSize", label: "Size" },
      { type: "weight", key: "titleWeight", label: "Weight" },
      { type: "color", key: "heroTextColor", label: "Colour" },
    ],
  },
  details: {
    title: "Details",
    controls: [
      { type: "color", key: "accentColor", label: "Date colour" },
      { type: "color", key: "heroTextColor", label: "Place colour" },
    ],
  },
  heading: {
    title: "Heading",
    controls: [
      { type: "font", key: "headingFont", label: "Font" },
      { type: "size", key: "headingSize", label: "Size" },
      { type: "weight", key: "headingWeight", label: "Weight" },
      { type: "color", key: "headingColor", label: "Colour" },
    ],
  },
  body: { title: "Body", controls: BODY_CONTROLS },
  message: { title: "Message", controls: BODY_CONTROLS },
  primaryButton: {
    title: { invitation: "Accept button", appreciation: "Photos button" },
    controls: [
      { type: "buttonStyle", key: "buttonStyle", label: "Style" },
      { type: "color", key: "buttonColor", label: "Colour" },
      { type: "color", key: "buttonTextColor", label: "Text colour" },
    ],
    shared: SHARED_BUTTON_CONTROLS,
  },
  secondaryButton: {
    title: { invitation: "Decline button" },
    controls: [
      { type: "buttonStyle", key: "secondaryButtonStyle", label: "Style" },
      { type: "color", key: "secondaryButtonColor", label: "Colour" },
      { type: "color", key: "secondaryButtonTextColor", label: "Text colour" },
    ],
    shared: SHARED_BUTTON_CONTROLS,
  },
  footer: {
    title: "Footer",
    controls: [
      { type: "padding", key: "footerPadding", label: "Padding" },
      { type: "align", key: "footerAlign", label: "Alignment" },
    ],
  },
};

/** The chips shown before anything is picked; "body" is left out since Message opens the same settings. */
const CHIP_PARTS: PreviewPart[] = [
  "page",
  "card",
  "header",
  "script",
  "title",
  "details",
  "heading",
  "message",
  "primaryButton",
  "secondaryButton",
  "footer",
];

const FONT_OPTIONS = DESIGN_FONTS.map((font) => ({ value: font, label: FONT_LABELS[font] }));
const WEIGHT_OPTIONS = DESIGN_WEIGHTS.map((weight) => ({ value: weight, label: WEIGHT_LABELS[weight] }));
const ALIGN_LABELS: Record<DesignAlign, string> = { left: "Left", center: "Centre" };
const ALIGN_OPTIONS = DESIGN_ALIGNS.map((align) => ({ value: align, label: ALIGN_LABELS[align] }));
const BUTTON_STYLE_LABELS: Record<ButtonStyle, string> = { filled: "Filled", outline: "Outline" };
const BUTTON_STYLE_OPTIONS = BUTTON_STYLES.map((style) => ({ value: style, label: BUTTON_STYLE_LABELS[style] }));

const titleFor = (part: PreviewPart, email: InvitationEmail) => {
  const { title } = PART_CONTROLS[part];
  return typeof title === "string" ? title : title[email];
};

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
  const id = `design-${control.key}`;
  switch (control.type) {
    case "color":
      return (
        <ColorField
          id={id}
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
    case "padding":
      return (
        <SidesInput
          label={control.label}
          value={design[control.key]}
          max={PADDING_MAX}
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
    case "font":
      return (
        <div className="flex flex-col gap-1">
          <SelectField
            id={id}
            label={control.label}
            value={design[control.key]}
            options={FONT_OPTIONS}
            disabled={disabled}
            onChange={(value) => onChange(control.key, value)}
          />
          <p className="text-right text-[11px] text-zinc-500">
            Falls back to a similar font if a reader&apos;s device lacks it.
          </p>
        </div>
      );
    case "size":
      return (
        <SizeField
          label={control.label}
          value={design[control.key]}
          min={SIZE_LIMITS[control.key].min}
          max={SIZE_LIMITS[control.key].max}
          disabled={disabled}
          onChange={(value) => onChange(control.key, value)}
        />
      );
    case "weight":
      return (
        <SelectField
          id={id}
          label={control.label}
          value={design[control.key]}
          options={WEIGHT_OPTIONS}
          disabled={disabled}
          onChange={(value) => onChange(control.key, value)}
        />
      );
    case "align":
      return (
        <ChoiceField
          label={control.label}
          value={design[control.key]}
          options={ALIGN_OPTIONS}
          disabled={disabled}
          onChange={(value) => onChange(control.key, value)}
        />
      );
    case "buttonRadius":
      return (
        <SizeField
          label={control.label}
          value={design.buttonRadius}
          min={0}
          max={RADIUS_MAX}
          disabled={disabled}
          onChange={(value) => onChange("buttonRadius", value)}
        />
      );
    case "buttonStyle":
      return (
        <ChoiceField
          label={control.label}
          value={design[control.key]}
          options={BUTTON_STYLE_OPTIONS}
          disabled={disabled}
          onChange={(value) => onChange(control.key, value)}
        />
      );
  }
}

function ControlList({
  controls,
  design,
  onChange,
  disabled,
}: {
  controls: DesignControl[];
  design: InvitationDesign;
  onChange: DesignChange;
  disabled: boolean;
}) {
  return controls.map((control) => (
    <DesignControlField
      key={control.key}
      control={control}
      design={design}
      onChange={onChange}
      disabled={disabled}
    />
  ));
}

/** One email's design, one part at a time: the part clicked in the preview, or picked from the chips. */
export function DesignControls({
  email,
  design,
  onChange,
  disabled,
  selectedPart,
  onSelectPart,
}: {
  email: InvitationEmail;
  design: InvitationDesign;
  onChange: DesignChange;
  disabled: boolean;
  selectedPart: PreviewPart | null;
  onSelectPart: (part: PreviewPart | null) => void;
}) {
  if (!selectedPart) {
    return (
      <div className="flex flex-col gap-3 px-4 py-4">
        <p className="text-[12px] text-zinc-500">Click a part of the email to style it.</p>
        <div className="flex flex-wrap gap-1.5">
          {CHIP_PARTS.filter((part) => titleFor(part, email)).map((part) => (
            <button
              key={part}
              type="button"
              onClick={() => onSelectPart(part)}
              className="rounded-full border border-border px-2.5 py-1 text-[12px] text-zinc-600 hover:bg-muted hover:text-foreground dark:text-zinc-300"
            >
              {titleFor(part, email)}
            </button>
          ))}
        </div>
      </div>
    );
  }

  const { controls, shared } = PART_CONTROLS[selectedPart];
  return (
    <div className="flex flex-col gap-3 px-4 py-4">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-medium text-foreground">{titleFor(selectedPart, email)}</h3>
        <button
          type="button"
          onClick={() => onSelectPart(null)}
          className="text-[12px] font-medium text-primary hover:underline"
        >
          Done
        </button>
      </div>
      <ControlList controls={controls} design={design} onChange={onChange} disabled={disabled} />
      {shared && (
        <>
          <h4 className="pt-2 text-[11px] font-medium uppercase tracking-wide text-muted-foreground">
            {email === "invitation" ? "Both buttons" : "Text & corners"}
          </h4>
          <ControlList controls={shared} design={design} onChange={onChange} disabled={disabled} />
        </>
      )}
    </div>
  );
}
