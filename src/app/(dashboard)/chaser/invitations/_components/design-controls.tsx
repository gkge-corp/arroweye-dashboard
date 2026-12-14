"use client";

import { ChevronDown } from "lucide-react";
import { useEffect, useRef } from "react";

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
import { cn } from "@/lib/utils";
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

type SectionId =
  | "page"
  | "card"
  | "header"
  | "script"
  | "headings"
  | "body"
  | "primaryButton"
  | "secondaryButton"
  | "footer";

/** A plain title, or one per email: a section with no title for an email isn't shown for it. */
type SectionTitle = string | Partial<Record<InvitationEmail, string>>;

const SHARED_BUTTON_CONTROLS: DesignControl[] = [
  { type: "font", key: "buttonFont", label: "Font" },
  { type: "size", key: "buttonSize", label: "Text size" },
  { type: "weight", key: "buttonWeight", label: "Text weight" },
  { type: "buttonRadius", key: "buttonRadius", label: "Corner radius" },
];

const SHARED_BUTTON_NOTE: SectionTitle = {
  invitation: "Font, text size, weight and corners apply to both buttons.",
};

/** Each section is opened by its first part; clicking any of its parts in the preview opens it too. */
const DESIGN_SECTIONS: {
  id: SectionId;
  title: SectionTitle;
  note?: SectionTitle;
  parts: PreviewPart[];
  controls: DesignControl[];
}[] = [
  {
    id: "page",
    title: "Page",
    parts: ["page"],
    controls: [{ type: "color", key: "pageBackground", label: "Background" }],
  },
  {
    id: "card",
    title: "Card",
    parts: ["card"],
    controls: [
      { type: "color", key: "cardBackground", label: "Background" },
      { type: "color", key: "cardBorderColor", label: "Border colour" },
      { type: "sides", key: "cardBorder", label: "Border width" },
      { type: "corners", key: "cardRadius", label: "Corner radius" },
    ],
  },
  {
    id: "header",
    title: "Header",
    parts: ["header", "details"],
    controls: [
      { type: "color", key: "heroBackground", label: "Background" },
      { type: "color", key: "heroTextColor", label: "Title & place" },
      { type: "color", key: "accentColor", label: "Script line & date" },
      { type: "color", key: "heroBorderColor", label: "Frame colour" },
      { type: "sides", key: "heroBorder", label: "Frame width" },
      { type: "padding", key: "heroPadding", label: "Padding" },
      { type: "align", key: "heroAlign", label: "Alignment" },
    ],
  },
  {
    id: "script",
    title: "Script line",
    parts: ["script"],
    controls: [
      { type: "font", key: "scriptFont", label: "Font" },
      { type: "color", key: "accentColor", label: "Colour (also the date)" },
    ],
  },
  {
    id: "headings",
    title: "Titles & headings",
    parts: ["title", "heading"],
    controls: [
      { type: "font", key: "headingFont", label: "Font" },
      { type: "size", key: "titleSize", label: "Title size" },
      { type: "weight", key: "titleWeight", label: "Title weight" },
      { type: "color", key: "heroTextColor", label: "Title colour" },
      { type: "size", key: "headingSize", label: "Heading size" },
      { type: "weight", key: "headingWeight", label: "Heading weight" },
      { type: "color", key: "headingColor", label: "Heading colour" },
    ],
  },
  {
    id: "body",
    title: "Body",
    parts: ["body", "message"],
    controls: [
      { type: "font", key: "bodyFont", label: "Font" },
      { type: "size", key: "bodySize", label: "Text size" },
      { type: "weight", key: "bodyWeight", label: "Text weight" },
      { type: "padding", key: "bodyPadding", label: "Padding" },
      { type: "align", key: "bodyAlign", label: "Alignment" },
    ],
  },
  {
    id: "primaryButton",
    title: { invitation: "Accept button", appreciation: "Photos button" },
    note: SHARED_BUTTON_NOTE,
    parts: ["primaryButton"],
    controls: [
      { type: "buttonStyle", key: "buttonStyle", label: "Style" },
      { type: "color", key: "buttonColor", label: "Colour" },
      { type: "color", key: "buttonTextColor", label: "Text colour" },
      ...SHARED_BUTTON_CONTROLS,
    ],
  },
  {
    id: "secondaryButton",
    title: { invitation: "Decline button" },
    note: SHARED_BUTTON_NOTE,
    parts: ["secondaryButton"],
    controls: [
      { type: "buttonStyle", key: "secondaryButtonStyle", label: "Style" },
      { type: "color", key: "secondaryButtonColor", label: "Colour" },
      { type: "color", key: "secondaryButtonTextColor", label: "Text colour" },
      ...SHARED_BUTTON_CONTROLS,
    ],
  },
  {
    id: "footer",
    title: "Footer",
    parts: ["footer"],
    controls: [
      { type: "padding", key: "footerPadding", label: "Padding" },
      { type: "align", key: "footerAlign", label: "Alignment" },
    ],
  },
];

const FONT_OPTIONS = DESIGN_FONTS.map((font) => ({ value: font, label: FONT_LABELS[font] }));
const WEIGHT_OPTIONS = DESIGN_WEIGHTS.map((weight) => ({ value: weight, label: WEIGHT_LABELS[weight] }));
const ALIGN_LABELS: Record<DesignAlign, string> = { left: "Left", center: "Centre" };
const ALIGN_OPTIONS = DESIGN_ALIGNS.map((align) => ({ value: align, label: ALIGN_LABELS[align] }));
const BUTTON_STYLE_LABELS: Record<ButtonStyle, string> = { filled: "Filled", outline: "Outline" };
const BUTTON_STYLE_OPTIONS = BUTTON_STYLES.map((style) => ({ value: style, label: BUTTON_STYLE_LABELS[style] }));

const forEmail = (text: SectionTitle | undefined, email: InvitationEmail) =>
  typeof text === "string" ? text : text?.[email];

const sectionOf = (part: PreviewPart | null) =>
  part ? DESIGN_SECTIONS.find((section) => section.parts.includes(part)) : undefined;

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
        <SelectField
          id={id}
          label={control.label}
          value={design[control.key]}
          options={FONT_OPTIONS}
          disabled={disabled}
          onChange={(value) => onChange(control.key, value)}
        />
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

/** One email's design, a section per part; the open section follows the part picked in the preview. */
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
  const openSection = sectionOf(selectedPart)?.id;
  const sectionRefs = useRef<Partial<Record<SectionId, HTMLElement | null>>>({});

  useEffect(() => {
    if (openSection) sectionRefs.current[openSection]?.scrollIntoView({ block: "nearest", behavior: "smooth" });
  }, [openSection]);

  return (
    <div className="flex flex-col">
      <p className="px-4 pb-2 pt-3 text-[12px] text-zinc-500">
        Click any part of the preview to style it. Fonts fall back to a similar one where a
        reader&apos;s device doesn&apos;t have them: Avenir, for one, often shows as Helvetica or
        Arial.
      </p>
      <div className="flex flex-col divide-y divide-border border-t border-border">
        {DESIGN_SECTIONS.map((section) => {
          const title = forEmail(section.title, email);
          if (!title) return null;
          const note = forEmail(section.note, email);
          const isOpen = section.id === openSection;
          return (
            <section
              key={section.id}
              ref={(element) => {
                sectionRefs.current[section.id] = element;
              }}
              className="flex scroll-mt-12 flex-col"
            >
              <button
                type="button"
                aria-expanded={isOpen}
                onClick={() => onSelectPart(isOpen ? null : section.parts[0])}
                className="flex items-center justify-between px-4 py-3 text-left"
              >
                <span
                  className={cn(
                    "text-[11px] font-medium uppercase tracking-wide",
                    isOpen ? "text-foreground" : "text-muted-foreground",
                  )}
                >
                  {title}
                </span>
                <ChevronDown
                  className={cn(
                    "size-4 text-muted-foreground transition-transform",
                    isOpen && "rotate-180",
                  )}
                />
              </button>
              {isOpen && (
                <div className="flex flex-col gap-3 px-4 pb-4">
                  {note && <p className="text-[12px] text-zinc-500">{note}</p>}
                  {section.controls.map((control) => (
                    <DesignControlField
                      key={control.key}
                      control={control}
                      design={design}
                      onChange={onChange}
                      disabled={disabled}
                    />
                  ))}
                </div>
              )}
            </section>
          );
        })}
      </div>
    </div>
  );
}
