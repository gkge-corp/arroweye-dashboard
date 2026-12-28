import { Copy } from "lucide-react";
import { copyToClipboard } from "@/app/(dashboard)/schedule/utils/copy-to-clipboard";
import { Button } from "@/components/ui/button";

export function ShareAddress({ address }: { address: string | null }) {
  if (!address) return <p className="text-[13px] text-zinc-500">Sheet access isn&apos;t set up yet. Ask your Arroweye contact.</p>;
  return (
    <div className="flex items-center gap-2">
      <code className="min-w-0 truncate rounded-md bg-zinc-100 px-2 py-1 text-[12px] select-all dark:bg-zinc-800" title={address}>
        {address}
      </code>
      <Button type="button" variant="ghost" onClick={() => copyToClipboard(address, "Address")}>
        <Copy /> Copy
      </Button>
    </div>
  );
}
