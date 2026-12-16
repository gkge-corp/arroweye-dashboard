"use client";

import { FlaskConical, HeartHandshake, Loader2, Mail } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Button } from "@/components/ui/button";
import type { InvitationComposer } from "@/hooks/chaser/use-invitation-composer";
import { cn } from "@/lib/utils";
import type { InvitationEmail } from "@/services/api/chaser-invitations";
import { AppreciationPanel } from "./appreciation-panel";
import { InvitationHeader } from "./invitation-header";
import { InvitationPanel } from "./invitation-panel";

const EMAILS = [
  { id: "invitation", label: "Invitation", icon: Mail },
  { id: "appreciation", label: "After the event", icon: HeartHandshake },
] as const;

/** The copy and design of both emails, on their own page. */
export function InvitationEmailEditor({ composer, email, disabled }: { composer: InvitationComposer; email: InvitationEmail; disabled: boolean }) {
  const overviewHref = usePathname() ?? "/chaser/invitations";
  const { saved, status, invitationError, missing } = composer;

  return (
    <div className="space-y-4">
      <InvitationHeader
        backHref={overviewHref}
        backLabel="Back to the invitation"
        title={composer.invitation.title || "New invitation"}
        subtitle="Email copy and design"
        status={status}
      >
        {status !== "cancelled" && (
          <>
            <Button
              type="button"
              variant="ghost"
              disabled={disabled || !!invitationError}
              title={invitationError ?? undefined}
              onClick={() => composer.sendTest(email)}
            >
              {composer.isSendingTest ? <Loader2 className="size-4 animate-spin" /> : <FlaskConical className="size-4" />}
              Send test to me
            </Button>
            {saved ? (
              <Button
                type="button"
                disabled={disabled || !!missing || !composer.hasUnsavedChanges}
                title={missing ?? undefined}
                onClick={composer.save}
              >
                {composer.isSaving && <Loader2 className="size-4 animate-spin" />}
                Save changes
              </Button>
            ) : (
              <Button asChild>
                <Link href={overviewHref}>Done</Link>
              </Button>
            )}
          </>
        )}
      </InvitationHeader>

      <div className="overflow-hidden rounded-xl border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900">
        <nav aria-label="Emails" className="flex items-center gap-1 border-b border-zinc-200 px-2 py-1.5 dark:border-zinc-800">
          {EMAILS.map((tab) => (
            <Link
              key={tab.id}
              href={`?email=${tab.id}`}
              replace
              scroll={false}
              aria-current={email === tab.id ? "page" : undefined}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-[13px] font-medium",
                email === tab.id ? "bg-zinc-100 text-zinc-950 dark:bg-zinc-800 dark:text-zinc-50" : "text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100",
              )}
            >
              <tab.icon className="size-4" />
              {tab.label}
            </Link>
          ))}
        </nav>
        <div className="@container h-[calc(100dvh-16rem)] min-h-[560px]">
          {email === "appreciation" ? (
            <AppreciationPanel composer={composer} disabled={disabled} />
          ) : (
            <InvitationPanel composer={composer} disabled={disabled} />
          )}
        </div>
      </div>
    </div>
  );
}
