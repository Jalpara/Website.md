import ArtCard from "@/components/ArtCard";
import EmptyState from "@/components/EmptyState";
import PageShell from "@/components/PageShell";
import SectionHeading from "@/components/SectionHeading";
import StatCard from "@/components/StatCard";
import { getArtOverview } from "@/lib/content";

export const metadata = {
  title: "Art",
  description: "Track pixel art and sketch progress in one markdown-backed gallery.",
};

export default function ArtPage() {
  const overview = getArtOverview();

  return (
    <PageShell>
      <SectionHeading
        eyebrow="Art"
        title="Track visual work across pixel art and sketches"
        description="Use this page to log finished pieces, works in progress, and learning milestones as you build taste and technique."
      />

      <section className="grid gap-4 md:grid-cols-3">
        <StatCard label="Total pieces" value={overview.stats.total} />
        <StatCard label="Pixel art" value={overview.stats.pixelArt} />
        <StatCard label="Sketches" value={overview.stats.sketches} />
      </section>
      <section className="grid gap-6 lg:grid-cols-2">
        <div className="space-y-4">
          <h2 className="text-2xl font-semibold tracking-tight text-stone-950">
            Pixel art
          </h2>
          {overview.pixelArt.length > 0 ? (
            <div className="grid gap-4">
              {overview.pixelArt.map((artwork) => (
                <ArtCard key={artwork.slug} artwork={artwork} />
              ))}
            </div>
          ) : (
            <EmptyState title="No pixel art yet" description="Add markdown notes in `content/art/pixel-art` with frontmatter like `title`, `date`, `status`, `image-url`, `tools`, and `description`." />
          )}
        </div>

        <div className="space-y-4">
          <h2 className="text-2xl font-semibold tracking-tight text-stone-950">
            Sketches
          </h2>
          {overview.sketches.length > 0 ? (
            <div className="grid gap-4">
              {overview.sketches.map((artwork) => (
                <ArtCard key={artwork.slug} artwork={artwork} />
              ))}
            </div>
          ) : (
            <EmptyState title="No sketches yet" description="Add markdown notes in `content/art/sketches` with frontmatter like `title`, `date`, `status`, `image-url`, `tools`, and `description`." />
          )}
        </div>
      </section>
    </PageShell>
  );
}
