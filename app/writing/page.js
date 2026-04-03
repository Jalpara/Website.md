import EmptyState from "@/components/EmptyState";
import PageShell from "@/components/PageShell";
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
    <PageShell>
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
        <div className="space-y-6">
          <EmptyState
            title="No writing added yet"
            description="Add markdown files under `content/writings` and they will appear here automatically."
          />
          <pre className="overflow-x-auto rounded-xl border bg-muted p-5 text-sm leading-7 text-foreground">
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
    </PageShell>
  );
}
