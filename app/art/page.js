import ArtCard from "@/components/ArtCard";
import EmptyState from "@/components/EmptyState";
import PageShell from "@/components/PageShell";
import SectionHeading from "@/components/SectionHeading";
import StatCard from "@/components/StatCard";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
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

      <section className="grid gap-6 lg:grid-cols-[0.95fr_1.05fr]">
        <Card>
          <CardHeader>
            <CardTitle>Log your progress</CardTitle>
          </CardHeader>
          <CardContent className="space-y-5 pt-0">
            <p className="text-sm leading-7 text-muted-foreground">
            Keep one markdown file per piece or study. Use `content/art/pixel-art`
            for finished sprites, tiles, palettes, and experiments. Use
            `content/art/sketches` for drawing drills, anatomy studies, and
            rough iterations.
            </p>
            <div className="grid gap-3 sm:grid-cols-2">
              <Card size="sm">
                <CardHeader>
                  <CardTitle className="text-sm">Pixel art folder</CardTitle>
                </CardHeader>
                <CardContent className="pt-0 font-mono text-sm">
                content/art/pixel-art
                </CardContent>
              </Card>
              <Card size="sm">
                <CardHeader>
                  <CardTitle className="text-sm">Sketch folder</CardTitle>
                </CardHeader>
                <CardContent className="pt-0 font-mono text-sm">
                content/art/sketches
                </CardContent>
              </Card>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Suggested frontmatter</CardTitle>
          </CardHeader>
          <CardContent className="pt-0">
          <pre className="overflow-x-auto rounded-xl border bg-muted p-5 text-sm leading-7 text-foreground">
            <code>{`---
title: Rooftop Cat
date: 2026-04-02
status: In Progress
image-url: /art/rooftop-cat.png
tools: ["Aseprite", "iPad"]
tags: ["Pixel Art", "Lighting"]
description: Small environment study with a stronger sunset palette.
---

Short notes about what improved, what felt hard, and what to try next.`}</code>
          </pre>
          </CardContent>
        </Card>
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
