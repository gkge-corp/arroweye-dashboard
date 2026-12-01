import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { isPlatformStaff } from "@/lib/admin-access";
import { getCurrentUser } from "@/lib/server/get-authorized-staff";
import { AdminNav } from "./_components/admin-nav";

export const metadata: Metadata = {
  title: "Admin - Arroweye",
};

export const dynamic = "force-dynamic";

// Platform role alone decides access, whatever the account type.
const hasAdminAccess = () =>
  getCurrentUser()
    .then(isPlatformStaff)
    .catch((error: unknown) => {
      console.error("Admin access check failed:", error);
      return false;
    });

export default async function AdminLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  if (!(await hasAdminAccess())) redirect("/campaigns");

  return (
    <div className="space-y-6 p-4 pb-24 lg:p-[20px] lg:pb-24">
      <div>
        <h1 className="text-[25px] font-semibold leading-tight tracking-[-0.025em]">Admin</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Manage users, organizations, campaigns and artists. Every change is recorded.
        </p>
      </div>
      <AdminNav />
      {children}
    </div>
  );
}
