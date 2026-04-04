import BirdCard from "@/components/BirdCard";
import EmptyState from "@/components/EmptyState";
import PageShell from "@/components/PageShell";
import SectionHeading from "@/components/SectionHeading";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { getAllBirds } from "@/lib/content";

export const metadata = {
  title: "Birds Seen",
  description: "Bird-watching notes enriched with Macaulay Library metadata, images, and audio.",
};

export default async function BirdsPage() {
  const birds = await getAllBirds();

  return (
    <PageShell>
      <Card className="border-border/70 bg-background/90">
        <CardHeader>
          <SectionHeading
            eyebrow="Bird Notes"
            title="Birds you have seen while bird watching"
            description="Each markdown file in `content/birds` acts as a note, while species info, images, and listen audio come from Wikipedia and linked media."
          />
        </CardHeader>
        <CardContent className="pt-0">
          <CardTitle className="text-sm text-muted-foreground">
            Species notes, identification, and field references.
          </CardTitle>
        </CardContent>
      </Card>

      {birds.length > 0 ? (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
          {birds.map((bird) => (
            <BirdCard key={bird.slug} bird={bird} />
          ))}
        </div>
      ) : (
        <EmptyState
          title="No bird notes yet"
          description="Add markdown files under `content/birds` using the bird name as the filename."
        />
      )}
    </PageShell>
  );
}
