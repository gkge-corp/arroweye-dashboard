"use client";

import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import type { ExtractedItem, MeetingDetail, UpdateRecapInput } from "@/types/chaser";
import { cardClassName, sectionTitleClassName } from "./field-classes";
import { RecapEditor } from "./recap-editor";

const RECAP_STATUS: Record<MeetingDetail["recap"]["status"], string | null> = {
  none: null,
  draft: "Recap draft",
  approved: "Recap approved",
  sent: "Recap sent",
};

function NotesList({ title, items }: { title: string; items: string[] }) {
  if (items.length === 0) return null;
  return (
    <div className="space-y-1">
      <h3 className="text-[13px] font-medium text-zinc-600 dark:text-zinc-300">{title}</h3>
      <ul className="list-disc space-y-1 pl-5 text-[14px] text-zinc-700 dark:text-zinc-200">
        {items.map((item, index) => (
          <li key={index}>{item}</li>
        ))}
      </ul>
    </div>
  );
}

const textsOf = (items: ExtractedItem[], kind: ExtractedItem["kind"]) =>
  items.filter((item) => item.kind === kind).map((item) => item.fields.title);

interface MeetingNotesProps {
  meeting: MeetingDetail;
  canManage: boolean;
  isRecapBusy: boolean;
  onSaveRecap: (input: UpdateRecapInput) => void;
  onApproveRecap: () => void;
  onSendRecap: () => void;
}

/** The client recap email, with the internal reading of the minutes folded underneath. */
export function MeetingNotes({ meeting, canManage, isRecapBusy, onSaveRecap, onApproveRecap, onSendRecap }: MeetingNotesProps) {
  const { recap } = meeting;
  const showRecap = canManage && recap.status !== "none";
  const status = RECAP_STATUS[recap.status];

  return (
    <section className={`${cardClassName} space-y-4`}>
      <div className="flex items-center justify-between gap-2">
        <h2 className={sectionTitleClassName}>Meeting notes</h2>
        {showRecap && status && (
          <span className="rounded-full bg-zinc-100 px-2 py-0.5 text-[12px] font-medium text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300">
            {status}
          </span>
        )}
      </div>

      {showRecap && (
        <RecapEditor
          // Remount when the saved recap changes so the form starts from it.
          key={JSON.stringify(recap)}
          recap={recap}
          isBusy={isRecapBusy}
          onSave={onSaveRecap}
          onApprove={onApproveRecap}
          onSend={onSendRecap}
        />
      )}

      <Accordion type="single" collapsible defaultValue={showRecap ? undefined : "internal"}>
        <AccordionItem value="internal" className="rounded-lg bg-zinc-900/5 px-4 dark:bg-white/5">
          <AccordionTrigger className="items-center py-3 hover:no-underline">
            <span className="text-[14px] font-medium">
              Internal notes <span className="font-normal text-zinc-500">· never sent to the client</span>
            </span>
          </AccordionTrigger>
          <AccordionContent className="space-y-3">
            <NotesList title="Agenda" items={meeting.extraction?.agenda ?? []} />
            <NotesList title="Discussion" items={meeting.extraction?.discussion ?? []} />
            <NotesList title="Decisions" items={textsOf(meeting.items, "decision")} />
            <NotesList title="Ideas, not agreed" items={textsOf(meeting.items, "discussion")} />
          </AccordionContent>
        </AccordionItem>
      </Accordion>
    </section>
  );
}
