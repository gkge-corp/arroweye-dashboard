import type { Metadata } from "next";
import Image from "next/image";
import { ReplyForm } from "./reply-form";

export const metadata: Metadata = {
  title: "Task update - Arroweye",
  robots: { index: false },
  // The address holds the reply token, so it never goes along to other sites.
  referrer: "no-referrer",
};

export default async function ReplyPage({
  params,
  searchParams,
}: {
  params: Promise<{ token: string }>;
  searchParams: Promise<{ answer?: string }>;
}) {
  const { token } = await params;
  const { answer } = await searchParams;

  return (
    <main className="flex min-h-dvh flex-col items-center justify-center gap-6 bg-zinc-100 px-4 py-10 text-zinc-950 dark:bg-zinc-950 dark:text-zinc-50">
      <Image src="/aestudio.svg" alt="Arroweye Studio" width={108} height={36} priority className="invert dark:invert-0" />
      <div className="w-full max-w-md rounded-2xl border border-zinc-200 bg-white p-5 sm:p-6 dark:border-zinc-800 dark:bg-zinc-900">
        <ReplyForm token={token} initialAnswer={answer} />
      </div>
    </main>
  );
}
