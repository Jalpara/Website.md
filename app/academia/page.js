import CourseCard from "@/components/CourseCard";
import EmptyState from "@/components/EmptyState";
import PageShell from "@/components/PageShell";
import SectionHeading from "@/components/SectionHeading";
import StatCard from "@/components/StatCard";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { getAcademiaOverview } from "@/lib/content";

export const metadata = {
  title: "Academia",
  description: "Formal education, online programs, and courses tracked from markdown notes.",
};

function AcademiaSection({ title, entries, emptyTitle }) {
  return (
    <section className="space-y-4">
      <h2 className="text-2xl font-semibold tracking-tight text-stone-950">
        {title}
      </h2>
      {entries.length > 0 ? (
        <div className="grid gap-4">
          {entries.map((entry) => (
            <CourseCard key={entry.slug} course={entry} />
          ))}
        </div>
      ) : (
        <EmptyState title={emptyTitle} description="Add a note in `content/academia` to populate this section." />
      )}
    </section>
  );
}

export default function AcademiaPage() {
  const overview = getAcademiaOverview();

  return (
    <PageShell>
      <SectionHeading
        eyebrow="Academia"
        title="A running record of formal study and self-directed learning"
        description="Track degrees, ongoing education, and the online programs shaping how you think about business, mathematics, cities, and social impact."
      />

      <section className="grid gap-4 md:grid-cols-4">
        <StatCard label="Total" value={overview.stats.total} />
        <StatCard label="Done" value={overview.stats.completed} />
        <StatCard label="Doing" value={overview.stats.ongoing} />
        <StatCard label="Interested" value={overview.stats.interested} />
      </section>

      <section className="grid gap-6 lg:grid-cols-[0.95fr_1.05fr]">
        <Card>
          <CardHeader>
            <CardTitle>Collection folder</CardTitle>
          </CardHeader>
          <CardContent className="space-y-5 pt-0">
            <p className="text-sm leading-7 text-muted-foreground">
            Keep each degree, course, or program as one markdown note and use the
            `section` plus `status` fields to control where it appears.
            </p>
          <p className="rounded-xl border bg-muted px-5 py-4 font-mono text-sm">
            content/academia/*.md
          </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Suggested frontmatter</CardTitle>
          </CardHeader>
          <CardContent className="pt-0">
          <pre className="overflow-x-auto rounded-xl border bg-muted p-5 text-sm leading-7 text-foreground">
            <code>{`---
title: BBA
provider: DY Patil Online University
section: Formal Education
status: Doing
progress: Ongoing
date: 2026-04-03
tags: ["Business", "Management"]
description: Current formal education focused on business fundamentals.
---`}</code>
          </pre>
          </CardContent>
        </Card>
      </section>

      <section className="grid gap-6 lg:grid-cols-2">
        <AcademiaSection
          title="Formal Education"
          entries={overview.formalEducation}
          emptyTitle="No formal education entries yet"
        />
        <AcademiaSection
          title="Online Courses & Programs"
          entries={overview.onlinePrograms}
          emptyTitle="No online courses or programs yet"
        />
      </section>
    </PageShell>
  );
}
