import SectionHeading from "@/components/SectionHeading";
import WritingsExplorer from "@/components/WritingsExplorer";
import { getAllWritings, getWritingTaxonomy } from "@/lib/content";

export const metadata = {
  title: "Writing",
  description: "A markdown-backed writing section for essays, notes, and drafts.",
};

export default function WritingPage() {
  const writings = getAllWritings();
  const taxonomy = getWritingTaxonomy();

  return (
    <main className="mx-auto flex w-full max-w-7xl flex-1 flex-col gap-10 px-6 py-16 sm:px-10 lg:px-12">
      <SectionHeading
        eyebrow="Writing"
        title="Essays, notes, and drafts from your vault"
        description="Each piece lives as a markdown file in `content/writings`. Use frontmatter for publish dates, status, series, and tags so the section stays organized as it grows."
      />

      {writings.length > 0 ? (
        <WritingsExplorer
          writings={writings}
          tags={taxonomy.tags}
          series={taxonomy.series}
          statuses={taxonomy.statuses}
        />
      ) : (
        <div className="rounded-[2rem] border border-dashed border-stone-300 bg-white/50 p-8">
          <h2 className="text-2xl font-semibold text-stone-900">
            No writing added yet
          </h2>
          <p className="mt-3 max-w-3xl text-stone-600">
            Add markdown files under `content/writings` and they will appear
            here automatically.
          </p>
          <pre className="mt-6 overflow-x-auto rounded-3xl bg-stone-950 p-5 text-sm leading-7 text-stone-100">
            <code>{`---
title: Thinking in Public
publishDate: 2026-04-02
status: Published
series: Notes on Building
tags: ["Writing", "Startups"]
excerpt: A short summary that appears on the writing index.
---

Write the full post in markdown here.`}</code>
          </pre>
        </div>
      )}
    </main>
  );
}
