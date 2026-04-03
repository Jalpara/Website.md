import BirdCard from "@/components/BirdCard";
import SectionHeading from "@/components/SectionHeading";
import { getAllBirds } from "@/lib/content";

export const metadata = {
  title: "Birds Seen",
  description: "Bird-watching notes enriched with Macaulay Library metadata, images, and audio.",
};

export default async function BirdsPage() {
  const birds = await getAllBirds();

  return (
    <main className="mx-auto flex w-full max-w-7xl flex-1 flex-col gap-10 px-6 py-16 sm:px-10 lg:px-12">
      <SectionHeading
        eyebrow="Bird Notes"
        title="Birds you have seen while bird watching"
        description="Each markdown file in `content/birds` acts as a note, while species info, images, and listen audio come from Macaulay Library."
      />

      {birds.length > 0 ? (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
          {birds.map((bird) => (
            <BirdCard key={bird.slug} bird={bird} />
          ))}
        </div>
      ) : (
        <div className="rounded-[2rem] border border-dashed border-stone-300 bg-white/50 px-6 py-16 text-center">
          <h2 className="text-2xl font-semibold text-stone-900">
            No bird notes yet
          </h2>
          <p className="mt-2 text-stone-600">
            Add markdown files under `content/birds` using the bird name as the
            filename.
          </p>
        </div>
      )}
    </main>
  );
}
