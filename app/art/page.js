import ArtCard from "@/components/ArtCard";
import SectionHeading from "@/components/SectionHeading";
import { getArtOverview } from "@/lib/content";

export const metadata = {
  title: "Art",
  description: "Track pixel art and sketch progress in one markdown-backed gallery.",
};

function EmptyState({ title, folder }) {
  return (
    <div className="rounded-[2rem] border border-dashed border-stone-300 bg-white/50 p-6">
      <h3 className="text-xl font-semibold tracking-tight text-stone-950">
        {title}
      </h3>
      <p className="mt-3 text-sm leading-7 text-stone-600">
        Add markdown notes in `{folder}` with frontmatter like `title`, `date`,
        `status`, `image-url`, `tools`, and `description`.
      </p>
    </div>
  );
}

export default function ArtPage() {
  const overview = getArtOverview();

  return (
    <main className="mx-auto flex w-full max-w-7xl flex-1 flex-col gap-10 px-6 py-16 sm:px-10 lg:px-12">
      <SectionHeading
        eyebrow="Art"
        title="Track visual work across pixel art and sketches"
        description="Use this page to log finished pieces, works in progress, and learning milestones as you build taste and technique."
      />

      <section className="grid gap-4 md:grid-cols-3">
        <div className="rounded-[2rem] border border-white/10 bg-white/75 p-5 shadow-[0_20px_70px_rgba(15,23,42,0.08)]">
          <p className="text-xs font-semibold uppercase tracking-[0.24em] text-stone-500">
            Total pieces
          </p>
          <p className="mt-3 text-4xl font-semibold tracking-tight text-stone-950">
            {overview.stats.total}
          </p>
        </div>
        <div className="rounded-[2rem] border border-white/10 bg-white/75 p-5 shadow-[0_20px_70px_rgba(15,23,42,0.08)]">
          <p className="text-xs font-semibold uppercase tracking-[0.24em] text-stone-500">
            Pixel art
          </p>
          <p className="mt-3 text-4xl font-semibold tracking-tight text-stone-950">
            {overview.stats.pixelArt}
          </p>
        </div>
        <div className="rounded-[2rem] border border-white/10 bg-white/75 p-5 shadow-[0_20px_70px_rgba(15,23,42,0.08)]">
          <p className="text-xs font-semibold uppercase tracking-[0.24em] text-stone-500">
            Sketches
          </p>
          <p className="mt-3 text-4xl font-semibold tracking-tight text-stone-950">
            {overview.stats.sketches}
          </p>
        </div>
      </section>

      <section className="grid gap-6 lg:grid-cols-[0.95fr_1.05fr]">
        <div className="rounded-[2rem] border border-white/10 bg-[linear-gradient(135deg,_rgba(251,191,36,0.15),_rgba(255,255,255,0.84))] p-6 shadow-[0_20px_70px_rgba(217,119,6,0.12)]">
          <h2 className="text-2xl font-semibold tracking-tight text-stone-950">
            Log your progress
          </h2>
          <p className="mt-3 text-sm leading-7 text-stone-700">
            Keep one markdown file per piece or study. Use `content/art/pixel-art`
            for finished sprites, tiles, palettes, and experiments. Use
            `content/art/sketches` for drawing drills, anatomy studies, and
            rough iterations.
          </p>
          <div className="mt-5 grid gap-3 sm:grid-cols-2">
            <div className="rounded-3xl bg-white/75 p-4">
              <p className="text-xs font-semibold uppercase tracking-[0.22em] text-stone-500">
                Pixel art folder
              </p>
              <p className="mt-2 font-mono text-sm text-stone-900">
                content/art/pixel-art
              </p>
            </div>
            <div className="rounded-3xl bg-white/75 p-4">
              <p className="text-xs font-semibold uppercase tracking-[0.22em] text-stone-500">
                Sketch folder
              </p>
              <p className="mt-2 font-mono text-sm text-stone-900">
                content/art/sketches
              </p>
            </div>
          </div>
        </div>

        <div className="rounded-[2rem] border border-white/10 bg-stone-950 p-6 text-stone-50 shadow-[0_30px_90px_rgba(15,23,42,0.28)]">
          <h2 className="text-2xl font-semibold tracking-tight">
            Suggested frontmatter
          </h2>
          <pre className="mt-5 overflow-x-auto rounded-3xl bg-white/5 p-5 text-sm leading-7 text-stone-100">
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
        </div>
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
            <EmptyState title="No pixel art yet" folder="content/art/pixel-art" />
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
            <EmptyState title="No sketches yet" folder="content/art/sketches" />
          )}
        </div>
      </section>
    </main>
  );
}
