import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

interface ReplyStatusProps {
  icon: LucideIcon;
  title: string;
  description: string;
  tone?: "neutral" | "success";
  /** A button under the text, e.g. to try again. */
  children?: React.ReactNode;
}

/** What the page shows instead of the form: a problem with the link, or nothing left to answer. */
export function ReplyStatus({ icon: Icon, title, description, tone = "neutral", children }: ReplyStatusProps) {
  return (
    <div role="status" className="flex flex-col items-center gap-4 py-4 text-center">
      <span
        className={cn(
          "flex size-12 items-center justify-center rounded-xl",
          tone === "success"
            ? "bg-brand-50 text-brand-600 dark:bg-brand-500/15 dark:text-brand-300"
            : "bg-zinc-100 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300",
        )}
      >
        <Icon className="size-6" />
      </span>
      <div className="space-y-1">
        <p className="text-[17px] font-semibold tracking-tight">{title}</p>
        <p className="mx-auto max-w-xs text-[14px] leading-relaxed text-zinc-500 text-pretty dark:text-zinc-400">{description}</p>
      </div>
      {children}
    </div>
  );
}
