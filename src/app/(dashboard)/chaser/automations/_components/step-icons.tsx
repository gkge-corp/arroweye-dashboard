import {
  AlarmClock,
  BellRing,
  CalendarClock,
  CalendarPlus,
  CalendarRange,
  CircleCheck,
  FileText,
  Flag,
  HeartHandshake,
  Hourglass,
  ListChecks,
  Mail,
  MailCheck,
  MailPlus,
  Megaphone,
  MessageSquareReply,
  OctagonAlert,
  PauseCircle,
  PartyPopper,
  Sparkles,
  CalendarCheck2,
  Send,
  ShieldCheck,
  Split,
  UserPlus,
  type LucideIcon,
} from "lucide-react";
import type { FlowNodeGroup } from "@/types/automations";

export const ICONS: Record<string, LucideIcon> = {
  task_assigned: UserPlus,
  task_due_soon: CalendarClock,
  task_overdue: AlarmClock,
  task_blocked: OctagonAlert,
  follow_up_due: BellRing,
  weekly_schedule: CalendarRange,
  router: Split,
  wait: Hourglass,
  check_reply: MessageSquareReply,
  email_owner: Mail,
  notify_leads: Megaphone,
  set_follow_up: CalendarPlus,
  update_follow_up: PauseCircle,
  ask_approval: ShieldCheck,
  send_briefing: FileText,
  guest_added: MailPlus,
  guest_responded: MailCheck,
  event_coming_up: PartyPopper,
  check_rsvp: ListChecks,
  send_invitation: Send,
  send_rsvp_thanks: HeartHandshake,
  send_event_reminder: BellRing,
  event_finished: CalendarCheck2,
  send_appreciation: Sparkles,
  end: Flag,
};

export const GROUP_ACCENT: Record<FlowNodeGroup, string> = {
  trigger: "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300",
  logic: "bg-sky-100 text-sky-700 dark:bg-sky-500/15 dark:text-sky-300",
  action: "bg-amber-100 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300",
  end: "bg-zinc-200 text-zinc-700 dark:bg-zinc-700 dark:text-zinc-200",
};

export const GROUP_LABEL: Record<FlowNodeGroup, string> = {
  trigger: "Triggers",
  logic: "Logic",
  action: "Actions",
  end: "Finish",
};

export function StepIcon({ type, group, className = "size-8" }: { type: string; group: FlowNodeGroup; className?: string }) {
  const Icon = ICONS[type] ?? CircleCheck;
  return (
    <span className={`flex shrink-0 items-center justify-center rounded-lg ${GROUP_ACCENT[group]} ${className}`}>
      <Icon className="size-4" />
    </span>
  );
}
