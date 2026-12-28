"use client";

import { useCanopyRegister } from "@/hooks/canopy/use-canopy-register";
import { RegisterSkeleton } from "../../_components/canopy-skeletons";
import { RegisterCard } from "./register-card";
import { RegisterConnect } from "./register-connect";
import { RegisterIssues } from "./register-issues";
import { SourceSheets } from "./source-sheets";

export function RegisterPanel() {
  const state = useCanopyRegister();
  const { status } = state;

  if (state.isError) return <p className="text-[14px] text-zinc-500">The register could not be loaded. Refresh to try again.</p>;
  if (!status) return <RegisterSkeleton />;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-[16px] font-semibold">Property register</h2>
        <p className="max-w-2xl text-[13px] text-zinc-500">
          Edits made in the sheet come into Canopy every 10 minutes, and edits made in the Tenancies table go back to it. Anything that
          can&apos;t be settled on its own waits below.
        </p>
      </div>
      {status.register ? (
        <RegisterCard state={state} status={status} register={status.register} />
      ) : (
        <RegisterConnect shareWith={status.share_with} isConnecting={state.isConnecting} onConnect={state.connect} />
      )}
      {status.register && <SourceSheets state={state} status={status} />}
      <RegisterIssues issues={status.issues} resolving={state.resolving} isBusy={state.isBusy} onResolve={state.resolve} />
    </div>
  );
}
