import { handleSchedule } from "@vercel/schedules";

import { runScheduledInvitations } from "@/lib/mailer/run-scheduled-invitations";

export const dynamic = "force-dynamic";
// Hobby's ceiling; the run stops starting new sends well before it.
export const maxDuration = 300;

const RUN_BUDGET_MS = 240_000;

/** Private: only Vercel Schedules can call it (see vercel.json). */
export const POST = handleSchedule(async (metadata) => {
  const summaries = await runScheduledInvitations(Date.now() + RUN_BUDGET_MS);
  console.log(`${metadata.name} run ${metadata.executionId}:`, summaries);
});
