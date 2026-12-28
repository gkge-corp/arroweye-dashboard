import { ConfirmDialog } from "@/app/(dashboard)/chaser/_components/confirm-dialog";
import { Button } from "@/components/ui/button";
import type { ChoiceProps } from "./conflict-choice";

/** For a tenancy whose row is gone from the sheet: put the row back, or end the tenancy. */
export function MissingChoice({ tenant, pending, isBusy, onChoose }: ChoiceProps & { tenant: string | null }) {
  return (
    <div className="flex flex-wrap gap-2 pt-2">
      <Button variant="outline" size="lg" disabled={isBusy} onClick={() => onChoose("restore")}>
        {pending === "restore" ? "Putting it back…" : "Put the row back"}
      </Button>
      <ConfirmDialog
        title="End this tenancy?"
        description={`${tenant ?? "This tenant"}'s tenancy is marked as ended. Its history, payments and files stay in Canopy.`}
        confirmLabel="End tenancy"
        isDestructive
        onConfirm={() => onChoose("end")}
      >
        <Button variant="ghost" size="lg" disabled={isBusy}>
          {pending === "end" ? "Ending…" : "End the tenancy"}
        </Button>
      </ConfirmDialog>
    </div>
  );
}
