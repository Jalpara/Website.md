import ExternalResourceCard from "@/components/ExternalResourceCard";
import SectionHeading from "@/components/SectionHeading";
import { getAllCompanyHandbooks } from "@/lib/content";

export const metadata = {
  title: "Company Handbooks",
  description: "A markdown-backed directory of public company handbooks and playbooks.",
};

export default function CompanyHandbooksPage() {
  const handbooks = getAllCompanyHandbooks();

  return (
    <main className="mx-auto flex w-full max-w-7xl flex-1 flex-col gap-10 px-6 py-16 sm:px-10 lg:px-12">
      <SectionHeading
        eyebrow="Company Handbooks"
        title="Public handbooks stored as markdown entries"
        description="Each handbook is a note in `content/company-handbooks`. Cards link directly to the published handbook, guide, or playbook."
      />

      {handbooks.length > 0 ? (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          {handbooks.map((handbook) => (
            <ExternalResourceCard
              key={handbook.slug}
              item={handbook}
              ctaLabel="Read"
            />
          ))}
        </div>
      ) : (
        <div className="rounded-[2rem] border border-dashed border-stone-300 bg-white/50 px-6 py-16 text-center">
          <h2 className="text-2xl font-semibold text-stone-900">
            No company handbooks added yet
          </h2>
          <p className="mt-2 text-stone-600">
            Add markdown files under `content/company-handbooks` to populate
            this directory.
          </p>
        </div>
      )}
    </main>
  );
}
