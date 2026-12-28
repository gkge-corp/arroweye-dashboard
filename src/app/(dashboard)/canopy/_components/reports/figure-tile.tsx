import { cn } from "@/lib/utils";
import type { CanopyFigure } from "@/types/canopy-reports";

export type OpenFigure = (figure: CanopyFigure) => void;

const focusClassName = "outline-none focus-visible:ring-2 focus-visible:ring-brand-500/40";

interface FigureTileProps {
  label: string;
  /** Null when it can't be stated; say why in `hint`. */
  value: string | number | null;
  hint?: React.ReactNode;
  /** The rows to open when the figure is clicked. */
  figure?: CanopyFigure;
  onOpen?: OpenFigure;
  /** A second figure that belongs beside this one. */
  aside?: { text: string; figure: CanopyFigure };
  className?: string;
}

/** One number. Clicking it opens the rows it was added up from. */
export function FigureTile({ label, value, hint, figure, onOpen, aside, className }: FigureTileProps) {
  const canOpen = figure && onOpen && value !== null;
  const content = (
    <>
      <span className="block text-[13px] text-zinc-500 dark:text-zinc-400">{label}</span>
      <span className="mt-1.5 block text-[20px] leading-none font-semibold tracking-[-0.02em] tabular-nums sm:text-[24px]">{value ?? "–"}</span>
      {hint && <span className="mt-2 block text-[12px] leading-snug text-zinc-500 dark:text-zinc-400">{hint}</span>}
    </>
  );
  const bodyClassName = "flex w-full flex-1 flex-col items-start rounded-xl px-4 py-3.5 text-left";

  return (
    <div className={cn("flex min-w-0 flex-col rounded-xl bg-zinc-50 dark:bg-zinc-900", className)}>
      {canOpen ? (
        <button
          type="button"
          aria-label={`${label}: ${value}. Show the rows`}
          onClick={() => onOpen(figure)}
          className={cn(bodyClassName, focusClassName, "transition-colors hover:bg-zinc-100 dark:hover:bg-zinc-800")}
        >
          {content}
        </button>
      ) : (
        <div className={bodyClassName}>{content}</div>
      )}
      {aside && onOpen && (
        <button
          type="button"
          onClick={() => onOpen(aside.figure)}
          className={cn(focusClassName, "rounded-b-xl px-4 pt-1 pb-3 text-left text-[12px] leading-snug text-amber-700 underline-offset-2 hover:underline dark:text-amber-400")}
        >
          {aside.text}
        </button>
      )}
    </div>
  );
}
