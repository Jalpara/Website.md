import ArtExplorer from "@/components/ArtExplorer";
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
      <ArtExplorer
        pixelArt={overview.pixelArt}
        sketches={overview.sketches}
      />
    </PageShell>
  );
}
