import DashboardManager from "@/components/DashboardManager";
import { getDashboardOverview } from "@/lib/dashboard";

export const metadata = {
  title: "Dashboard",
  description: "Owner-only dashboard for markdown CRUD and Strava configuration.",
};

export default async function DashboardPage() {
  const overview = await getDashboardOverview();

  return (
    <DashboardManager
      currentUser={overview.currentUser}
      initialCollections={overview.collections}
      initialStrava={overview.strava}
      totalEntries={overview.totalEntries}
    />
  );
}
