import ExternalResourceCard from "@/components/ExternalResourceCard";
import SectionHeading from "@/components/SectionHeading";
import { getAllOpenStartups } from "@/lib/content";

export const metadata = {
  title: "Open Startups",
  description: "A markdown-backed directory of open startups and transparency pages.",
};

export default function OpenStartupsPage() {
  const startups = getAllOpenStartups();

  return (
    <main className="mx-auto flex w-full max-w-7xl flex-1 flex-col gap-10 px-6 py-16 sm:px-10 lg:px-12">
      <SectionHeading
        eyebrow="Open Startups"
        title="Startup transparency pages stored as markdown entries"
        description="Each open startup is a note in `content/open-startups`. Cards link directly to the public startup or transparency page."
      />

      {startups.length > 0 ? (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          {startups.map((startup) => (
            <ExternalResourceCard
              key={startup.slug}
              item={startup}
              ctaLabel="Visit"
            />
          ))}
        </div>
      ) : (
        <div className="rounded-[2rem] border border-dashed border-stone-300 bg-white/50 px-6 py-16 text-center">
          <h2 className="text-2xl font-semibold text-stone-900">
            No open startups added yet
          </h2>
          <p className="mt-2 text-stone-600">
            Add markdown files under `content/open-startups` to populate this
            directory.
          </p>
        </div>
      )}
    </main>
  );
}
