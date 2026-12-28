import Link from "next/link";
import { cn } from "@/lib/utils";

const statClassName =
  "rounded-xl bg-zinc-50 px-4 py-3.5 text-left outline-none focus-visible:ring-2 focus-visible:ring-brand-500/40 dark:bg-zinc-900";

function StatContent({ label, value, needsWork }: { label: string; value: number | undefined; needsWork?: boolean }) {
  return (
    <>
      <span className="block text-[13px] text-zinc-500">{label}</span>
      <span
        className={cn(
          "mt-1.5 block text-[26px] font-semibold leading-none tracking-[-0.02em] tabular-nums",
          needsWork && !!value && "text-amber-700 dark:text-amber-400",
        )}
      >
        {value ?? "–"}
      </span>
    </>
  );
}

interface TenancyStatsProps {
  total: number;
  missing: number;
  onlyMissing: boolean;
  onToggleMissing: () => void;
  /** Open issues with the register, for people who manage it. */
  registerIssues?: { count: number | undefined };
}

/** The numbers above the table. "Missing details" narrows the table to those tenancies. */
export function TenancyStats({ total, missing, onlyMissing, onToggleMissing, registerIssues }: TenancyStatsProps) {
  return (
    <div className={cn("grid grid-cols-2 gap-3", registerIssues && "sm:grid-cols-3")}>
      <div className={statClassName}>
        <StatContent label="Current tenancies" value={total} />
      </div>
      <button
        type="button"
        aria-pressed={onlyMissing}
        disabled={!missing && !onlyMissing}
        onClick={onToggleMissing}
        className={cn(statClassName, "transition-colors enabled:hover:bg-zinc-100 dark:enabled:hover:bg-zinc-800", onlyMissing && "ring-1 ring-amber-500/60")}
      >
        <StatContent label={onlyMissing ? "Missing details · showing only these" : "Missing details"} value={missing} needsWork />
      </button>
      {registerIssues && (
        <Link href="/canopy/register" className={cn(statClassName, "col-span-2 transition-colors hover:bg-zinc-100 sm:col-span-1 dark:hover:bg-zinc-800")}>
          <StatContent label="Register issues" value={registerIssues.count} needsWork />
        </Link>
      )}
    </div>
  );
}
