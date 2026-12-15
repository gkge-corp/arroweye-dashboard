"use client";

import { isRsvpAnswer, useRsvp } from "@/hooks/chaser/use-rsvp";
import { cn } from "@/lib/utils";
import type { RsvpAnswer } from "@/types/chaser-invitations";

const COPY = {
  accept: { prompt: "Confirm that you'll be attending.", button: "Confirm attendance" },
  decline: { prompt: "Confirm that you can't make it.", button: "Confirm decline" },
};

const mutedText = "text-sm text-[#77776f]";

function RsvpAnswerForm({ token, answer }: { token: string; answer: RsvpAnswer }) {
  const rsvp = useRsvp(token, answer);

  if (rsvp.isLoading) return <p className={mutedText}>Loading…</p>;
  if (!rsvp.summary) return <p className={mutedText}>{rsvp.loadError ?? "This RSVP link is invalid or has expired."}</p>;

  const { summary } = rsvp;
  return (
    <>
      {summary.email && <p className="text-[10px] font-bold uppercase tracking-[2.5px] text-[#a18b64]">{summary.email}</p>}
      <h1 className="mt-3 text-2xl font-bold tracking-tight">{summary.title}</h1>
      {summary.closed ? (
        <p className={cn("mt-6", mutedText)}>This event has passed, so responses are closed.</p>
      ) : rsvp.doneMessage ? (
        <p className={cn("mt-6", mutedText)}>{rsvp.doneMessage}</p>
      ) : (
        <div className="mt-6 flex flex-col items-center gap-5">
          <p className={mutedText}>{COPY[answer].prompt}</p>
          <button
            type="button"
            disabled={rsvp.isSubmitting}
            onClick={rsvp.submit}
            className={cn(
              "border px-6 py-3.5 text-[10px] font-bold uppercase tracking-[1.4px] transition-opacity disabled:opacity-60",
              answer === "accept" ? "border-[#202820] bg-[#202820] text-[#fffefa]" : "border-[#c9bea9] bg-[#fffefa] text-[#5e594e]",
            )}
          >
            {rsvp.isSubmitting ? "Saving…" : COPY[answer].button}
          </button>
          {rsvp.submitError && <p className="text-sm text-red-700">{rsvp.submitError}</p>}
        </div>
      )}
    </>
  );
}

export function RsvpConfirmForm({ token, answer }: { token: string; answer: string | undefined }) {
  if (!token || !isRsvpAnswer(answer)) return <p className={mutedText}>This RSVP link is invalid or has expired.</p>;
  return <RsvpAnswerForm token={token} answer={answer} />;
}
