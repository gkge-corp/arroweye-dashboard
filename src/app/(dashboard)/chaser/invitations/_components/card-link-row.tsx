import { ChevronRight, type LucideIcon } from "lucide-react";
import Link from "next/link";

interface CardLinkRowProps {
  href: string;
  icon: LucideIcon;
  title: string;
  badge?: React.ReactNode;
  /** The lines under the title. */
  children: React.ReactNode;
}

/** A row of a card that opens another page. */
export function CardLinkRow({ href, icon: Icon, title, badge, children }: CardLinkRowProps) {
  return (
    <li>
      <Link
        href={href}
        className="group flex items-center gap-3 rounded-lg px-2 py-2.5 outline-none hover:bg-muted/50 focus-visible:ring-2 focus-visible:ring-brand-500/25"
      >
        <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-zinc-100 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-200">
          <Icon className="size-4" />
        </span>
        <span className="min-w-0 flex-1">
          <span className="flex items-center gap-2">
            <span className="truncate text-[13px] font-medium">{title}</span>
            {badge}
          </span>
          {children}
        </span>
        <ChevronRight className="size-4 shrink-0 text-zinc-400 transition-transform group-hover:translate-x-0.5" />
      </Link>
    </li>
  );
}
