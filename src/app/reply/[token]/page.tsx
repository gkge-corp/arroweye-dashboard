import type { Metadata } from "next";
import { ReplyForm } from "./reply-form";

export const metadata: Metadata = {
  title: "Task update - Arroweye",
  robots: { index: false },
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
    <main className="flex min-h-dvh items-center justify-center bg-zinc-100 px-4 py-10 text-zinc-950">
      <div className="w-full max-w-md rounded-2xl bg-white px-7 py-8 shadow-sm">
        <ReplyForm token={token} initialAnswer={answer} />
      </div>
    </main>
  );
}
