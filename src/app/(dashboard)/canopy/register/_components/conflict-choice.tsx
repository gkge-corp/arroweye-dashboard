import { format, isMatch, parseISO } from "date-fns";
import { Button } from "@/components/ui/button";
import type { CanopyRegisterChoice, CanopyRegisterDifference } from "@/types/canopy";

export interface ChoiceProps {
  /** The choice being saved. */
  pending: CanopyRegisterChoice | null;
  isBusy: boolean;
  onChoose: (keep: CanopyRegisterChoice) => void;
}

const SIDES = [
  { side: "sheet", title: "In the sheet", action: "Keep the sheet's" },
  { side: "canopy", title: "In Canopy", action: "Keep Canopy's" },
] as const;

function formatValue(value: string | number) {
  if (value === "") return <span className="text-zinc-400">Blank</span>;
  // Rent is the only amount in the register.
  if (typeof value === "number") return `₦${value.toLocaleString("en-NG")}`;
  return isMatch(value, "yyyy-MM-dd") ? format(parseISO(value), "d MMM yyyy") : value;
}

/** Both versions of a row side by side, each with the button that keeps it. */
export function ConflictChoice({ differences, pending, isBusy, onChoose }: ChoiceProps & { differences: CanopyRegisterDifference[] }) {
  return (
    <div className="grid gap-2 pt-2 sm:grid-cols-2">
      {SIDES.map(({ side, title, action }) => (
        <div key={side} className="flex flex-col gap-3 rounded-lg bg-white p-3 dark:bg-zinc-800/60">
          <p className="text-[12px] text-zinc-500">{title}</p>
          <dl className="flex-1 space-y-2">
            {differences.map((difference) => (
              <div key={difference.column}>
                <dt className="text-[12px] text-zinc-500">{difference.column}</dt>
                <dd className="text-[14px] break-words tabular-nums">{formatValue(difference[side])}</dd>
              </div>
            ))}
          </dl>
          <Button variant="outline" size="lg" disabled={isBusy} onClick={() => onChoose(side)}>
            {pending === side ? "Saving…" : action}
          </Button>
        </div>
      ))}
    </div>
  );
}
