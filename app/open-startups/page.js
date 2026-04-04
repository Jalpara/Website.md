import EmptyState from "@/components/EmptyState";
import ExternalResourceCard from "@/components/ExternalResourceCard";
import PageShell from "@/components/PageShell";
import SectionHeading from "@/components/SectionHeading";
import { getAllOpenStartups } from "@/lib/content";

export const metadata = {
  title: "Open Startups",
  description: "A markdown-backed directory of open startups and transparency pages.",
};

export default function OpenStartupsPage() {
  const startups = getAllOpenStartups();

  return (
    <PageShell>
      <SectionHeading
        eyebrow="Open Startups"
        title="Startup transparency pages stored as markdown entries"
        description="Each open startup is a note in `content/open-startups`. Cards link directly to the public startup or transparency page."
      />

      {startups.length > 0 ? (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
          {startups.map((startup) => (
            <ExternalResourceCard
              key={startup.slug}
              item={startup}
              ctaLabel="Visit"
            />
          ))}
        </div>
      ) : (
        <EmptyState
          title="No open startups added yet"
          description="Add markdown files under `content/open-startups` to populate this directory."
        />
      )}
    </PageShell>
  );
}
