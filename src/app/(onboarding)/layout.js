import { getCurrentUser } from "@/lib/session";
import { redirect } from "next/navigation";

export default async function OnboardingLayout({ children }) {
  const user = await getCurrentUser();

  if (!user) {
    redirect("/login");
  }

  // Admins don't need onboarding
  const isAdmin = user.role === "ADMIN" || user.role === "SUPER_ADMIN";

  if (isAdmin) {
    redirect("/dashboard");
  }

  if (user.hasOnboarded) {
    redirect("/dashboard");
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-slate-950">{children}</div>
  );
}
