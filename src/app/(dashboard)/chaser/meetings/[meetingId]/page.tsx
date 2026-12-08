"use client";

import { useParams } from "next/navigation";
import { MeetingReview } from "../../_components/meeting-review";

export default function ChaserMeetingPage() {
  const { meetingId } = useParams<{ meetingId: string }>();
  return <MeetingReview meetingId={decodeURIComponent(meetingId)} />;
}
