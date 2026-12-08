"use client";

import { ChevronLeft } from "lucide-react";
import Link from "next/link";
import { useNewMeeting } from "@/hooks/chaser/use-new-meeting";
import { NewMeetingForm } from "../../_components/new-meeting-form";

export default function NewMeetingPage() {
  const form = useNewMeeting();

  return (
    <>
      <div>
        <Link href="/chaser" className="inline-flex items-center gap-1 text-[13px] text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100">
          <ChevronLeft className="size-4" /> Meetings
        </Link>
        <h1 className="mt-1 text-[25px] font-semibold leading-tight tracking-[-0.025em]">New meeting</h1>
      </div>
      <NewMeetingForm form={form} />
    </>
  );
}
