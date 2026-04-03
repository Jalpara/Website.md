import EmptyState from "@/components/EmptyState";
import ExternalResourceCard from "@/components/ExternalResourceCard";
import PageShell from "@/components/PageShell";
import SectionHeading from "@/components/SectionHeading";
import { getAllCompanyHandbooks } from "@/lib/content";

export const metadata = {
  title: "Company Handbooks",
  description: "A markdown-backed directory of public company handbooks and playbooks.",
};

export default function CompanyHandbooksPage() {
  const handbooks = getAllCompanyHandbooks();

  return (
    <PageShell>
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
        <EmptyState
          title="No company handbooks added yet"
          description="Add markdown files under `content/company-handbooks` to populate this directory."
        />
      )}
    </PageShell>
  );
}
