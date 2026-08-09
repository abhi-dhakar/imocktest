import { getCurrentUser } from "@/lib/session";
import DashboardSettingsClient from "@/components/dashboard/DashboardSettingsClient";

export default async function DashboardSettingsPage() {
  const user = await getCurrentUser();
  return <DashboardSettingsClient user={user} />;
}
