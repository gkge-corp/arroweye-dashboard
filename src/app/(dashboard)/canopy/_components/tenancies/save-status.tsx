import { CircleAlert, CircleCheck, Loader2 } from "lucide-react";
import type { TenancySaveState } from "@/hooks/canopy/use-canopy-tenancies";

const ICONS = {
  busy: <Loader2 className="size-4 animate-spin" />,
  done: <CircleCheck className="size-4 text-green-600" />,
  warning: <CircleAlert className="size-4 shrink-0 text-amber-600" />,
};

export function SaveStatus({ state }: { state: TenancySaveState | null }) {
  return (
    <p role="status" className="flex items-center gap-1.5 text-[13px] text-zinc-500">
      {state && (
        <>
          {ICONS[state.kind]}
          {state.text}
        </>
      )}
    </p>
  );
}
