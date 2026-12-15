"use client";

import { Link2, Unlink2 } from "lucide-react";
import { useState, type CSSProperties } from "react";

import {
  BORDER_MAX,
  clampSize,
  CORNER_KEYS,
  RADIUS_MAX,
  SIDE_KEYS,
} from "@/lib/mailer/invitation-design";
import { cn } from "@/lib/utils";
import type { DesignCorners, DesignSides } from "@/types/mailer";

const SIDE_LABELS: Record<keyof DesignSides, string> = {
  top: "Top",
  right: "Right",
  bottom: "Bottom",
  left: "Left",
};

const CORNER_LABELS: Record<keyof DesignCorners, string> = {
  topLeft: "Top left",
  topRight: "Top right",
  bottomRight: "Bottom right",
  bottomLeft: "Bottom left",
};

/** Where each input sits in the 3×3 grid around the mini box. */
const SIDE_CELLS: Record<keyof DesignSides, string> = {
  top: "col-start-2 row-start-1",
  right: "col-start-3 row-start-2",
  bottom: "col-start-2 row-start-3",
  left: "col-start-1 row-start-2",
};

const CORNER_CELLS: Record<keyof DesignCorners, string> = {
  topLeft: "col-start-1 row-start-1",
  topRight: "col-start-3 row-start-1",
  bottomRight: "col-start-3 row-start-3",
  bottomLeft: "col-start-1 row-start-3",
};

const allEqual = (values: number[]) => values.every((value) => value === values[0]);

/** A px number; the typed text shows until blur, so a value below `min` can be typed on the way to a valid one. */
export function PxInput({
  label,
  value,
  min = 0,
  max,
  disabled,
  className,
  onChange,
}: {
  label: string;
  value: number;
  min?: number;
  max: number;
  disabled: boolean;
  className?: string;
  onChange: (value: number) => void;
}) {
  const [typed, setTyped] = useState<string | null>(null);

  return (
    <label className={cn("relative block", className)}>
      <span className="sr-only">{label}</span>
      <input
        type="number"
        inputMode="numeric"
        min={min}
        max={max}
        value={typed ?? value}
        disabled={disabled}
        title={label}
        onChange={(event) => {
          setTyped(event.target.value);
          onChange(clampSize(event.target.value, 0, max, value));
        }}
        // The design resolves anything below min to min, so blur just shows that value.
        onBlur={() => setTyped(null)}
        className="h-8 w-full rounded-md border border-border bg-background pl-2 pr-6 text-xs tabular-nums outline-none focus-visible:ring-2 focus-visible:ring-primary/30 disabled:opacity-50 [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none"
      />
      <span className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 text-[10px] text-muted-foreground">
        px
      </span>
    </label>
  );
}

function LinkToggle({
  linked,
  disabled,
  onToggle,
}: {
  linked: boolean;
  disabled: boolean;
  onToggle: () => void;
}) {
  return (
    <button
      type="button"
      aria-pressed={linked}
      disabled={disabled}
      onClick={onToggle}
      title={linked ? "Edit each one separately" : "Use one value for all"}
      className="inline-flex items-center gap-1 rounded-md px-1.5 py-1 text-xs text-muted-foreground hover:bg-muted hover:text-foreground disabled:opacity-40"
    >
      {linked ? <Link2 className="size-3.5" /> : <Unlink2 className="size-3.5" />}
      {linked ? "All" : "Each"}
    </button>
  );
}

function BoxInput<K extends string>({
  label,
  keys,
  labels,
  cells,
  values,
  max,
  disabled,
  boxStyle,
  onChange,
}: {
  label: string;
  keys: K[];
  labels: Record<K, string>;
  cells: Record<K, string>;
  values: Record<K, number>;
  max: number;
  disabled: boolean;
  boxStyle: CSSProperties;
  onChange: (values: Record<K, number>) => void;
}) {
  const sameValues = allEqual(keys.map((key) => values[key]));
  const [prefersLinked, setPrefersLinked] = useState(sameValues);
  // Differing values (say, after Reset) always show each side.
  const linked = prefersLinked && sameValues;

  const setAll = (value: number) =>
    onChange(Object.fromEntries(keys.map((key) => [key, value])) as Record<K, number>);

  const toggleLinked = () => {
    if (!linked) setAll(values[keys[0]]);
    setPrefersLinked(!linked);
  };

  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center justify-between gap-3">
        <span className="text-sm text-foreground">{label}</span>
        <LinkToggle linked={linked} disabled={disabled} onToggle={toggleLinked} />
      </div>
      {linked ? (
        <PxInput
          label={`${label}, all`}
          value={values[keys[0]]}
          max={max}
          disabled={disabled}
          className="w-24 self-end"
          onChange={setAll}
        />
      ) : (
        <div className="grid w-56 grid-cols-[4.5rem_1fr_4.5rem] grid-rows-3 items-center gap-1.5 self-end">
          {keys.map((key) => (
            <PxInput
              key={key}
              label={`${label}, ${labels[key].toLowerCase()}`}
              value={values[key]}
              max={max}
              disabled={disabled}
              className={cells[key]}
              onChange={(value) => onChange({ ...values, [key]: value })}
            />
          ))}
          <div
            aria-hidden
            className="col-start-2 row-start-2 mx-auto h-10 w-14 border-muted-foreground/70 bg-muted"
            style={boxStyle}
          />
        </div>
      )}
    </div>
  );
}

/** Mini box shows each side's border, capped so thick borders still fit. */
export function SidesInput({
  label,
  value,
  max = BORDER_MAX,
  disabled,
  onChange,
}: {
  label: string;
  value: DesignSides;
  max?: number;
  disabled: boolean;
  onChange: (value: DesignSides) => void;
}) {
  return (
    <BoxInput
      label={label}
      keys={SIDE_KEYS}
      labels={SIDE_LABELS}
      cells={SIDE_CELLS}
      values={value}
      max={max}
      disabled={disabled}
      boxStyle={{
        borderStyle: "solid",
        borderTopWidth: Math.min(value.top, 4),
        borderRightWidth: Math.min(value.right, 4),
        borderBottomWidth: Math.min(value.bottom, 4),
        borderLeftWidth: Math.min(value.left, 4),
      }}
      onChange={onChange}
    />
  );
}

export function CornersInput({
  label,
  value,
  disabled,
  onChange,
}: {
  label: string;
  value: DesignCorners;
  disabled: boolean;
  onChange: (value: DesignCorners) => void;
}) {
  return (
    <BoxInput
      label={label}
      keys={CORNER_KEYS}
      labels={CORNER_LABELS}
      cells={CORNER_CELLS}
      values={value}
      max={RADIUS_MAX}
      disabled={disabled}
      boxStyle={{
        borderStyle: "solid",
        borderWidth: 2,
        borderRadius: CORNER_KEYS.map((key) => `${Math.min(value[key], 16)}px`).join(" "),
      }}
      onChange={onChange}
    />
  );
}
