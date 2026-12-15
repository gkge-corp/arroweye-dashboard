import { CircleCheck } from "lucide-react";
import { ICONS } from "./step-icons";

const MAX_ICONS = 6;

/** An automation's steps as a row of small linked icons. */
export function StepFlow({ types }: { types: string[] }) {
  const hiddenCount = types.length - MAX_ICONS;

  return (
    <span aria-hidden className="flex items-center">
      {types.slice(0, MAX_ICONS).map((type, index) => {
        const Icon = ICONS[type] ?? CircleCheck;
        return (
          <span key={index} className="flex items-center">
            {index > 0 && <span className="h-px w-2.5 bg-zinc-300 dark:bg-zinc-600" />}
            <span className="flex size-6 items-center justify-center rounded-md border border-zinc-200 bg-white text-zinc-600 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-300">
              <Icon className="size-3.5" />
            </span>
          </span>
        );
      })}
      {hiddenCount > 0 && <span className="ml-1.5 text-[12px] tabular-nums text-zinc-500">+{hiddenCount}</span>}
    </span>
  );
}
