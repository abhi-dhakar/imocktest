import DashboardSidebar from "@/components/dashboard/DashboardSidebar";
import DashboardTopbar from "@/components/dashboard/DashboardTopbar";
import MobileBottomNav from "@/components/dashboard/MobileBottomNav";
import { getCurrentUserWithExam } from "@/lib/session";
import { redirect } from "next/navigation";

export default async function DashboardLayout({ children }) {
  const user = await getCurrentUserWithExam();

  if (!user) {
    redirect("/login");
  }

  // Banned users can't access dashboard
  if (user.isBanned) {
    redirect("/banned");
  }

  const isAdmin = user.role === "ADMIN" || user.role === "SUPER_ADMIN";

  // Force onboarding only for regular users
  if (!isAdmin && !user.hasOnboarded) {
    redirect("/onboarding");
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-slate-950">
      <DashboardSidebar user={user} />
      <div className="lg:pl-64">
        <DashboardTopbar user={user} />
        <main className="p-4 sm:p-6 lg:p-8">{children}</main>
      </div>

      {/* ✅ Mobile bottom navigation */}
      <MobileBottomNav />
    </div>
  );
}
