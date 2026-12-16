import { HeartHandshake, Mail } from "lucide-react";
import { cn } from "@/lib/utils";
import { cardClassName } from "../../_components/field-classes";
import { CardLinkRow } from "./card-link-row";

/** Opens each email's editor. `invitationError` is what the invitation still needs. */
export function InvitationEmailLinks({ invitationError }: { invitationError: string | null }) {
  return (
    <section className={cn(cardClassName, "pb-2")}>
      <h2 className="text-[15px] font-semibold">Emails</h2>
      <p className="mb-2 text-[12px] text-zinc-500">What guests receive. Open one to edit its copy and design.</p>
      <ul className="-mx-2">
        <CardLinkRow href="?email=invitation" icon={Mail} title="Invitation">
          <span className={cn("block truncate text-[12px]", invitationError ? "text-amber-700 dark:text-amber-400" : "text-zinc-500")}>
            {invitationError ?? "Event details and RSVP"}
          </span>
        </CardLinkRow>
        <CardLinkRow href="?email=appreciation" icon={HeartHandshake} title="After the event">
          <span className="block truncate text-[12px] text-zinc-500">A thank-you to guests who accepted</span>
        </CardLinkRow>
      </ul>
    </section>
  );
}
