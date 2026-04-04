import { notFound } from "next/navigation";
import DashboardManager from "@/components/DashboardManager";
import { getDashboardCollectionByKey, getDashboardOverview } from "@/lib/dashboard";

export async function generateMetadata({ params }) {
  const { section } = await params;
  const collection = getDashboardCollectionByKey(section);

  if (!collection) {
    return {
      title: "Content",
    };
  }

  return {
    title: `${collection.label} | Dashboard`,
    description: `Manage ${collection.label} markdown content from the owner dashboard.`,
  };
}

export default async function DashboardContentSectionPage({ params }) {
  const { section } = await params;
  const overview = await getDashboardOverview();
  const selectedCollection = overview.collections.find(
    (collection) => collection.key === section,
  );

  if (!selectedCollection) {
    notFound();
  }

  return (
    <DashboardManager
      currentUser={overview.currentUser}
      initialCollections={overview.collections}
      initialCollectionKey={selectedCollection.key}
    />
  );
}
