import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Chaser - Arroweye",
};

export default function ChaserLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <div className="space-y-6 p-4 pb-24 lg:p-[20px] lg:pb-24">{children}</div>;
}
