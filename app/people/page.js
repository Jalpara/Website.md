import PersonCard from "@/components/PersonCard";
import SectionHeading from "@/components/SectionHeading";
import { getAllPeople } from "@/lib/content";

export const metadata = {
  title: "Interesting People",
  description: "A markdown-backed directory of interesting people.",
};

export default function PeoplePage() {
  const people = getAllPeople();

  return (
    <main className="mx-auto flex w-full max-w-7xl flex-1 flex-col gap-10 px-6 py-16 sm:px-10 lg:px-12">
      <SectionHeading
        eyebrow="Interesting People"
        title="People stored as markdown entries"
        description="Each person is a note in `content/interesting-people`. Cards show metadata from frontmatter and open the person’s website directly."
      />

      {people.length > 0 ? (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          {people.map((person) => (
            <PersonCard key={person.slug} person={person} />
          ))}
        </div>
      ) : (
        <div className="rounded-[2rem] border border-dashed border-stone-300 bg-white/50 px-6 py-16 text-center">
          <h2 className="text-2xl font-semibold text-stone-900">
            No people added yet
          </h2>
          <p className="mt-2 text-stone-600">
            Add markdown files under `content/interesting-people` to populate
            this directory.
          </p>
        </div>
      )}
    </main>
  );
}
