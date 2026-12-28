"use client";

import { formatDistanceToNow } from "date-fns";
import { CircleCheck, CircleDashed, Clock, ExternalLink } from "lucide-react";
import { useState } from "react";
import { cardClassName, inputClassName, labelClassName } from "@/app/(dashboard)/chaser/_components/field-classes";
import { Button } from "@/components/ui/button";
import type { CanopyRegisterState } from "@/hooks/canopy/use-canopy-register";
import type { CanopyRegisterStatus } from "@/types/canopy";
import { ShareAddress } from "./share-address";

const SHEETS = [
  { source: "maintenance", label: "Maintenance log", gives: "Repairs and what they cost" },
  { source: "revenue", label: "Revenue register", gives: "Rent collected" },
  { source: "expense", label: "Expense register", gives: "Operating expenses" },
] as const;

type SourceSheet = CanopyRegisterStatus["sources"][number];

function SheetRow({ label, gives, sheet }: { label: string; gives: string; sheet?: SourceSheet }) {
  const Icon = !sheet ? CircleDashed : sheet.last_synced_at ? CircleCheck : Clock;
  return (
    <li className="flex items-center gap-3 py-3">
      <Icon className={sheet?.last_synced_at ? "size-4 shrink-0 text-brand-500" : "size-4 shrink-0 text-zinc-400"} />
      <div className="min-w-0 flex-1">
        <p className="text-[14px] font-medium">{label}</p>
        <p className="text-[13px] text-zinc-500">
          {!sheet
            ? `Not connected · ${gives}`
            : sheet.last_synced_at
              ? `Read ${formatDistanceToNow(new Date(sheet.last_synced_at), { addSuffix: true })}`
              : "Connected, waiting to be read"}
        </p>
      </div>
      {sheet && (
        <Button asChild variant="ghost" size="lg">
          <a href={sheet.spreadsheet_url} target="_blank" rel="noopener noreferrer" aria-label={`Open the ${label.toLowerCase()}`}>
            Open <ExternalLink />
          </a>
        </Button>
      )}
    </li>
  );
}

function ConnectForm({ shareWith, isConnecting, isBusy, onConnect }: { shareWith: string | null; isConnecting: boolean; isBusy: boolean; onConnect: (url: string, onConnected: () => void) => void }) {
  const [url, setUrl] = useState("");
  return (
    <form
      className="space-y-3 border-t border-zinc-100 pt-4 dark:border-zinc-800"
      onSubmit={(event) => {
        event.preventDefault();
        onConnect(url.trim(), () => setUrl(""));
      }}
    >
      <div className="space-y-1.5">
        <p className="text-[13px] text-zinc-600 dark:text-zinc-300">Share the workbook with this address. View access is enough, since Canopy never changes these sheets.</p>
        <ShareAddress address={shareWith} />
      </div>
      <div className="space-y-1">
        <label htmlFor="source-url" className={labelClassName}>
          Workbook link
        </label>
        <div className="flex flex-col gap-2 sm:flex-row">
          <input
            id="source-url"
            type="url"
            required
            value={url}
            disabled={isConnecting}
            onChange={(event) => setUrl(event.target.value)}
            placeholder="https://docs.google.com/spreadsheets/d/…"
            className={inputClassName}
          />
          <Button type="submit" size="lg" className="h-10 px-4" disabled={!url.trim() || isBusy}>
            {isConnecting ? "Connecting…" : "Connect"}
          </Button>
        </div>
        <p className="text-[12px] text-zinc-500">
          {isConnecting ? "Reading the workbook. This can take a minute." : "Canopy finds the right tabs by their columns. Connecting a workbook replaces the one used before for those tabs."}
        </p>
      </div>
    </form>
  );
}

/** The sheets repairs, rent received and expenses come from. */
export function SourceSheets({ state, status }: { state: CanopyRegisterState; status: CanopyRegisterStatus }) {
  const [isAdding, setAdding] = useState(false);
  const isMissing = SHEETS.some(({ source }) => !status.sources.some((sheet) => sheet.source === source));

  return (
    <section className="space-y-3">
      <div>
        <h3 className="text-[14px] font-semibold">Repairs, income and expenses</h3>
        <p className="text-[13px] text-zinc-500">Canopy reads these sheets every 10 minutes and never writes to them.</p>
      </div>
      <div className={cardClassName}>
        <ul className="divide-y divide-zinc-100 dark:divide-zinc-800">
          {SHEETS.map(({ source, label, gives }) => (
            <SheetRow key={source} label={label} gives={gives} sheet={status.sources.find((sheet) => sheet.source === source)} />
          ))}
        </ul>
        {isMissing || isAdding ? (
          <ConnectForm
            shareWith={status.share_with}
            isConnecting={state.isConnectingSource}
            isBusy={state.isBusy}
            onConnect={(url, onConnected) =>
              state.connectSource(url, () => {
                onConnected();
                setAdding(false);
              })
            }
          />
        ) : (
          <Button variant="outline" size="lg" onClick={() => setAdding(true)}>
            Connect a different workbook
          </Button>
        )}
      </div>
    </section>
  );
}
