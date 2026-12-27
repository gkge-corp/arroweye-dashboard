"use client";

import { Copy } from "lucide-react";
import { useState } from "react";
import { cardClassName, inputClassName, labelClassName } from "@/app/(dashboard)/chaser/_components/field-classes";
import { copyToClipboard } from "@/app/(dashboard)/schedule/utils/copy-to-clipboard";
import { Button } from "@/components/ui/button";

function Step({ number, title, children }: { number: number; title: string; children: React.ReactNode }) {
  return (
    <li className="flex gap-3">
      <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-zinc-100 text-[12px] font-medium tabular-nums text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300">
        {number}
      </span>
      <div className="min-w-0 flex-1 space-y-1.5 pt-0.5">
        <p className="text-[14px] font-medium leading-tight">{title}</p>
        {children}
      </div>
    </li>
  );
}

function ShareAddress({ address }: { address: string | null }) {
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

interface RegisterConnectProps {
  shareWith: string | null;
  isConnecting: boolean;
  onConnect: (sheetUrl: string) => void;
}

export function RegisterConnect({ shareWith, isConnecting, onConnect }: RegisterConnectProps) {
  const [url, setUrl] = useState("");

  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    onConnect(url.trim());
  };

  return (
    <form onSubmit={submit} className={cardClassName}>
      <ol className="max-w-2xl space-y-5">
        <Step number={1} title="Make sure it's a Google Sheet">
          <p className="text-[13px] text-zinc-500">
            If the register is an Excel file, open it in Drive and choose File → Save as Google Sheets. Work in that copy from now on.
          </p>
        </Step>
        <Step number={2} title="Share it as an editor with this address">
          <ShareAddress address={shareWith} />
        </Step>
        <Step number={3} title="Open the register's tab and paste its link">
          <label htmlFor="register-url" className={`${labelClassName} sr-only`}>
            Sheet link
          </label>
          <div className="flex flex-col gap-2 sm:flex-row">
            <input
              id="register-url"
              type="url"
              required
              value={url}
              onChange={(event) => setUrl(event.target.value)}
              placeholder="https://docs.google.com/spreadsheets/d/…"
              className={inputClassName}
              disabled={isConnecting}
            />
            <Button type="submit" size="lg" className="h-10 px-4" disabled={!url.trim() || isConnecting}>
              {isConnecting ? "Connecting…" : "Connect register"}
            </Button>
          </div>
          <p className="text-[12px] text-zinc-500">
            {isConnecting
              ? "Reading the register. The first time can take a minute."
              : "Occupancy IDs tie each row to its tenancy, so keep them unchanged. Rows without one are given the next ID."}
          </p>
        </Step>
      </ol>
    </form>
  );
}
