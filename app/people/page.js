import EmptyState from "@/components/EmptyState";
import PageShell from "@/components/PageShell";
import PersonCard from "@/components/PersonCard";
import SectionHeading from "@/components/SectionHeading";
import { getAllPeople } from "@/lib/content";

export const metadata = {
  title: "Interesting People",
  description: "A markdown-backed directory of interesting people.",
};

export const dynamic = "force-dynamic";

export default async function PeoplePage() {
  const people = await getAllPeople();

  return (
    <PageShell>
      <SectionHeading
        eyebrow="Interesting People"
        title="Interesting people stored as markdown entries"
        description="Each person is a note in `content/interesting-people`. Cards show metadata from frontmatter and open the person’s website directly."
      />

      {people.length > 0 ? (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
          {people.map((person) => (
            <PersonCard key={person.slug} person={person} />
          ))}
        </div>
      ) : (
        <EmptyState
          title="No people added yet"
          description="Add markdown files under `content/interesting-people` to populate this directory."
        />
      )}
    </PageShell>
  );
}
