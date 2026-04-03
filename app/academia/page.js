import CourseCard from "@/components/CourseCard";
import SectionHeading from "@/components/SectionHeading";
import { getAcademiaOverview } from "@/lib/content";

export const metadata = {
  title: "Academia",
  description: "Formal education, online programs, and courses tracked from markdown notes.",
};

function EmptyState({ title, folder }) {
  return (
    <div className="rounded-[2rem] border border-dashed border-stone-300 bg-white/50 p-6">
      <h3 className="text-xl font-semibold tracking-tight text-stone-950">
        {title}
      </h3>
      <p className="mt-3 text-sm leading-7 text-stone-600">
        Add a note in `{folder}` to populate this section.
      </p>
    </div>
  );
}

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
        <EmptyState title={emptyTitle} folder="content/academia" />
      )}
    </section>
  );
}

export default function AcademiaPage() {
  const overview = getAcademiaOverview();

  return (
    <main className="mx-auto flex w-full max-w-7xl flex-1 flex-col gap-10 px-6 py-16 sm:px-10 lg:px-12">
      <SectionHeading
        eyebrow="Academia"
        title="A running record of formal study and self-directed learning"
        description="Track degrees, ongoing education, and the online programs shaping how you think about business, mathematics, cities, and social impact."
      />

      <section className="grid gap-4 md:grid-cols-4">
        <div className="rounded-[2rem] border border-white/10 bg-white/75 p-5 shadow-[0_20px_70px_rgba(15,23,42,0.08)]">
          <p className="text-xs font-semibold uppercase tracking-[0.24em] text-stone-500">
            Total
          </p>
          <p className="mt-3 text-4xl font-semibold tracking-tight text-stone-950">
            {overview.stats.total}
          </p>
        </div>
        <div className="rounded-[2rem] border border-white/10 bg-white/75 p-5 shadow-[0_20px_70px_rgba(15,23,42,0.08)]">
          <p className="text-xs font-semibold uppercase tracking-[0.24em] text-stone-500">
            Done
          </p>
          <p className="mt-3 text-4xl font-semibold tracking-tight text-stone-950">
            {overview.stats.completed}
          </p>
        </div>
        <div className="rounded-[2rem] border border-white/10 bg-white/75 p-5 shadow-[0_20px_70px_rgba(15,23,42,0.08)]">
          <p className="text-xs font-semibold uppercase tracking-[0.24em] text-stone-500">
            Doing
          </p>
          <p className="mt-3 text-4xl font-semibold tracking-tight text-stone-950">
            {overview.stats.ongoing}
          </p>
        </div>
        <div className="rounded-[2rem] border border-white/10 bg-white/75 p-5 shadow-[0_20px_70px_rgba(15,23,42,0.08)]">
          <p className="text-xs font-semibold uppercase tracking-[0.24em] text-stone-500">
            Interested
          </p>
          <p className="mt-3 text-4xl font-semibold tracking-tight text-stone-950">
            {overview.stats.interested}
          </p>
        </div>
      </section>

      <section className="grid gap-6 lg:grid-cols-[0.95fr_1.05fr]">
        <div className="rounded-[2rem] border border-white/10 bg-[linear-gradient(135deg,_rgba(34,197,94,0.15),_rgba(255,255,255,0.82))] p-6 shadow-[0_20px_70px_rgba(22,163,74,0.12)]">
          <h2 className="text-2xl font-semibold tracking-tight text-stone-950">
            Collection folder
          </h2>
          <p className="mt-3 text-sm leading-7 text-stone-700">
            Keep each degree, course, or program as one markdown note and use the
            `section` plus `status` fields to control where it appears.
          </p>
          <p className="mt-5 rounded-3xl bg-white/75 px-5 py-4 font-mono text-sm text-stone-900">
            content/academia/*.md
          </p>
        </div>

        <div className="rounded-[2rem] border border-white/10 bg-stone-950 p-6 text-stone-50 shadow-[0_30px_90px_rgba(15,23,42,0.28)]">
          <h2 className="text-2xl font-semibold tracking-tight">
            Suggested frontmatter
          </h2>
          <pre className="mt-5 overflow-x-auto rounded-3xl bg-white/5 p-5 text-sm leading-7 text-stone-100">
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
        </div>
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
    </main>
  );
}
