"use client";

import { Loader2 } from "lucide-react";

/** Rounded square with a plus in its open top-right corner, from the design. */
function EpkIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      className="size-[18px]"
      aria-hidden="true"
    >
      <path d="M13 4H7a3 3 0 0 0-3 3v10a3 3 0 0 0 3 3h10a3 3 0 0 0 3-3v-6" />
      <path d="M19 2v6M16 5h6" />
    </svg>
  );
}

interface DownloadEpkButtonProps {
  onClick: () => void;
  loading: boolean;
}

export function DownloadEpkButton({ onClick, loading }: DownloadEpkButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={loading}
      className="inline-flex h-11 items-center gap-2.5 rounded-full border border-white/80 bg-transparent px-7 text-base font-medium text-white transition-colors hover:bg-white/10 active:scale-[0.97] disabled:cursor-wait disabled:opacity-70"
    >
      {loading ? (
        <Loader2 className="size-[18px] animate-spin" />
      ) : (
        <EpkIcon />
      )}
      {loading ? "Preparing EPK…" : "Download EPK"}
    </button>
  );
}
