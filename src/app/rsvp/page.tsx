import type { Metadata } from "next";

import { RsvpConfirmForm } from "./rsvp-confirm-form";

export const metadata: Metadata = {
  title: "RSVP - Arroweye",
  robots: { index: false },
};

export default async function RsvpPage({
  searchParams,
}: {
  searchParams: Promise<{ token?: string; answer?: string }>;
}) {
  const { token = "", answer } = await searchParams;

  return (
    <main className="flex min-h-dvh items-center justify-center bg-[#efede7] px-4 py-10 text-[#20231f]">
      <div className="w-full max-w-md border-t-[5px] border-[#b89b68] bg-[#fffefa] px-8 py-10 text-center shadow-sm">
        <RsvpConfirmForm token={token} answer={answer} />
      </div>
    </main>
  );
}
