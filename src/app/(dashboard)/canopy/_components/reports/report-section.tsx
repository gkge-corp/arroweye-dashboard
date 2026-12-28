import { cn } from "@/lib/utils";

interface ReportSectionProps {
  title: string;
  description?: React.ReactNode;
  action?: React.ReactNode;
  className?: string;
  children: React.ReactNode;
}

export function ReportSection({ title, description, action, className, children }: ReportSectionProps) {
  return (
    <section className={cn("min-w-0 space-y-3", className)}>
      <div className="flex flex-wrap items-end justify-between gap-x-4 gap-y-2">
        <div className="min-w-0">
          <h2 className="text-[16px] font-semibold">{title}</h2>
          {description && <p className="text-[13px] text-zinc-500 dark:text-zinc-400">{description}</p>}
        </div>
        {action}
      </div>
      {children}
    </section>
  );
}
