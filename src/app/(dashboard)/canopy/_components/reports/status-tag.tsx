import { cn } from "@/lib/utils";

const TONES = {
  neutral: "bg-zinc-100 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300",
  good: "bg-green-100 text-green-800 dark:bg-green-500/15 dark:text-green-300",
  attention: "bg-amber-100 text-amber-800 dark:bg-amber-500/15 dark:text-amber-300",
  bad: "bg-red-100 text-red-700 dark:bg-red-500/15 dark:text-red-300",
};

export type Tone = keyof typeof TONES;

export function StatusTag({ tone = "neutral", children }: { tone?: Tone; children: React.ReactNode }) {
  return <span className={cn("inline-flex shrink-0 items-center rounded-md px-1.5 py-0.5 text-[12px] font-medium whitespace-nowrap", TONES[tone])}>{children}</span>;
}
