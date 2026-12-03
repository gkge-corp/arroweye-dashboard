import { Switch } from "@/components/ui/switch";
import { cn } from "@/lib/utils";
import type { AccessLevel } from "@/lib/org-role";

const ROLE_OPTIONS = [
  { value: "manager", label: "Manager" },
  { value: "member", label: "Member" },
] as const;

interface MemberAccessOptionsProps {
  value: AccessLevel;
  onChange: (value: AccessLevel) => void;
  disabled?: boolean;
}

export function MemberAccessOptions({ value, onChange, disabled }: MemberAccessOptionsProps) {
  const role = value === "manager" ? "manager" : "member";

  return (
    <div className="flex flex-wrap items-center gap-4">
      <div role="radiogroup" aria-label="Role" className="inline-flex rounded-full bg-zinc-100 p-1 dark:bg-zinc-800">
        {ROLE_OPTIONS.map((option) => {
          const selected = option.value === role;
          return (
            <button
              key={option.value}
              type="button"
              role="radio"
              aria-checked={selected}
              disabled={disabled}
              onClick={() => onChange(option.value)}
              className={cn(
                "rounded-full px-4 py-1.5 text-[14px] font-[500] transition-colors disabled:cursor-not-allowed",
                selected
                  ? "bg-white text-zinc-950 shadow-sm dark:bg-zinc-600 dark:text-zinc-50"
                  : "text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100",
              )}
            >
              {option.label}
            </button>
          );
        })}
      </div>

      {/* Managers always get reports, so the switch only applies to members. */}
      {role === "member" && (
        <label className="flex items-center gap-2 text-[14px] text-zinc-700 dark:text-zinc-300">
          <Switch
            checked={value === "member_reports"}
            disabled={disabled}
            onCheckedChange={(checked) => onChange(checked ? "member_reports" : "member")}
          />
          Reports
        </label>
      )}
    </div>
  );
}
