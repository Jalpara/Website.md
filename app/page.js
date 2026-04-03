import Link from "next/link";
import SectionHeading from "@/components/SectionHeading";
import {
  getAcademiaOverview,
  getArtOverview,
  getAllBooks,
  getAllFitnessActivities,
  getAllPeople,
  getAllRubiksPractices,
  getAllTags,
  getAllWritings,
} from "@/lib/content";

export default async function HomePage() {
  const academia = getAcademiaOverview();
  const art = getArtOverview();
  const books = getAllBooks();
  const fitnessActivities = await getAllFitnessActivities();
  const people = getAllPeople();
  const rubiksPractices = getAllRubiksPractices();
  const writings = getAllWritings();
  const tags = getAllTags().slice(0, 8);

  return (
    <main className="mx-auto flex w-full max-w-7xl flex-1 flex-col gap-16 px-6 py-16 sm:px-10 lg:px-12">
      <section className="grid gap-10 lg:grid-cols-[1.35fr_0.9fr] lg:items-end">
        <SectionHeading
          eyebrow="Obsidian Library"
          title="Your markdown vault, rendered like a living bookshelf."
          description="Every book lives as a markdown file in your Obsidian vault. This site turns those notes into a browseable, filterable library without introducing a database."
        />
        <div className="rounded-[2rem] border border-white/10 bg-stone-950 p-8 text-stone-50 shadow-[0_30px_90px_rgba(15,23,42,0.28)]">
          <p className="text-sm uppercase tracking-[0.26em] text-amber-300">
            Snapshot
          </p>
          <div className="mt-6 grid grid-cols-2 gap-6 md:grid-cols-7">
            <div>
              <p className="text-4xl font-semibold">{books.length}</p>
              <p className="mt-1 text-sm text-stone-300">Books indexed</p>
            </div>
            <div>
              <p className="text-4xl font-semibold">{people.length}</p>
              <p className="mt-1 text-sm text-stone-300">People indexed</p>
            </div>
            <div>
              <p className="text-4xl font-semibold">{writings.length}</p>
              <p className="mt-1 text-sm text-stone-300">Pieces written</p>
            </div>
            <div>
              <p className="text-4xl font-semibold">{fitnessActivities.length}</p>
              <p className="mt-1 text-sm text-stone-300">Fitness logs</p>
            </div>
            <div>
              <p className="text-4xl font-semibold">{rubiksPractices.length}</p>
              <p className="mt-1 text-sm text-stone-300">Cube practices</p>
            </div>
            <div>
              <p className="text-4xl font-semibold">{art.stats.total}</p>
              <p className="mt-1 text-sm text-stone-300">Art logs</p>
            </div>
            <div>
              <p className="text-4xl font-semibold">{academia.stats.total}</p>
              <p className="mt-1 text-sm text-stone-300">Academia entries</p>
            </div>
          </div>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              href="/books"
              className="inline-flex rounded-full bg-amber-400 px-5 py-3 text-sm font-semibold text-stone-950 transition hover:bg-amber-300"
            >
              Open library
            </Link>
            <Link
              href="/people"
              className="inline-flex rounded-full border border-white/20 px-5 py-3 text-sm font-semibold text-stone-50 transition hover:border-white/40"
            >
              Open people
            </Link>
            <Link
              href="/writing"
              className="inline-flex rounded-full border border-white/20 px-5 py-3 text-sm font-semibold text-stone-50 transition hover:border-white/40"
            >
              Open writing
            </Link>
            <Link
              href="/fitness"
              className="inline-flex rounded-full border border-white/20 px-5 py-3 text-sm font-semibold text-stone-50 transition hover:border-white/40"
            >
              Open fitness
            </Link>
            <Link
              href="/rubiks"
              className="inline-flex rounded-full border border-white/20 px-5 py-3 text-sm font-semibold text-stone-50 transition hover:border-white/40"
            >
              Open rubiks
            </Link>
            <Link
              href="/art"
              className="inline-flex rounded-full border border-white/20 px-5 py-3 text-sm font-semibold text-stone-50 transition hover:border-white/40"
            >
              Open art
            </Link>
            <Link
              href="/academia"
              className="inline-flex rounded-full border border-white/20 px-5 py-3 text-sm font-semibold text-stone-50 transition hover:border-white/40"
            >
              Open academia
            </Link>
            <Link
              href="/open-startups"
              className="inline-flex rounded-full border border-white/20 px-5 py-3 text-sm font-semibold text-stone-50 transition hover:border-white/40"
            >
              Open startups
            </Link>
            <Link
              href="/company-handbooks"
              className="inline-flex rounded-full border border-white/20 px-5 py-3 text-sm font-semibold text-stone-50 transition hover:border-white/40"
            >
              Open handbooks
            </Link>
            <Link
              href="/oss-friends"
              className="inline-flex rounded-full border border-white/20 px-5 py-3 text-sm font-semibold text-stone-50 transition hover:border-white/40"
            >
              Open OSS friends
            </Link>
            <Link
              href="/birds"
              className="inline-flex rounded-full border border-white/20 px-5 py-3 text-sm font-semibold text-stone-50 transition hover:border-white/40"
            >
              Open birds
            </Link>
            <Link
              href="/instruments"
              className="inline-flex rounded-full border border-white/20 px-5 py-3 text-sm font-semibold text-stone-50 transition hover:border-white/40"
            >
              Open instruments
            </Link>
          </div>
        </div>
      </section>

      <section className="grid gap-6 lg:grid-cols-[0.95fr_1.05fr]">
        <div className="rounded-[2rem] border border-white/10 bg-[linear-gradient(135deg,_rgba(249,115,22,0.16),_rgba(255,255,255,0.82))] p-8 shadow-[0_20px_70px_rgba(249,115,22,0.12)]">
          <h2 className="text-2xl font-semibold text-stone-950">Writing</h2>
          <p className="mt-3 text-stone-700">
            Draft essays, publish notes, and organize long-form writing with
            tags, series, and status directly from markdown frontmatter.
          </p>
          <p className="mt-6 rounded-3xl bg-white/70 px-5 py-4 font-mono text-sm text-stone-900">
            content/writings/*.md
          </p>
        </div>

        <div className="rounded-[2rem] border border-white/10 bg-white/70 p-8 shadow-[0_20px_70px_rgba(15,23,42,0.08)] backdrop-blur">
          <h2 className="text-2xl font-semibold text-stone-950">
            Writing frontmatter
          </h2>
          <pre className="mt-6 overflow-x-auto rounded-3xl bg-stone-950 p-5 text-sm leading-7 text-stone-100">
            <code>{`---
title: Thinking in Public
publishDate: 2026-04-02
status: Published
series: Notes on Building
tags: ["Writing", "Systems"]
excerpt: A short summary shown on the writing index.
---

Your full post in markdown.`}</code>
          </pre>
        </div>
      </section>

      <section className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
        <div className="rounded-[2rem] border border-white/10 bg-white/70 p-8 shadow-[0_20px_70px_rgba(15,23,42,0.08)] backdrop-blur">
          <h2 className="text-2xl font-semibold text-stone-950">
            Content model
          </h2>
          <p className="mt-3 text-stone-600">
            Frontmatter powers the structured fields. Markdown body content is
            rendered on detail pages, so the vault remains the single source of
            truth.
          </p>
          <pre className="mt-6 overflow-x-auto rounded-3xl bg-stone-950 p-5 text-sm leading-7 text-stone-100">
            <code>{`---
title: Atomic Habits
author: James Clear
authors: ["James Clear"]
category: Self-Help
categories: ["Self-Help"]
publishDate: 2018-10-18
totalPage: 216
---`}</code>
          </pre>
        </div>

        <div className="rounded-[2rem] border border-white/10 bg-[linear-gradient(135deg,_rgba(245,158,11,0.16),_rgba(255,255,255,0.75))] p-8 shadow-[0_20px_70px_rgba(245,158,11,0.12)]">
          <h2 className="text-2xl font-semibold text-stone-950">
            Fast navigation
          </h2>
          <p className="mt-3 text-stone-700">
            Browse cards, filter by category or author, sort instantly, and
            open dedicated pages for each book.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            {tags.map((tag) => (
              <Link
                key={tag.slug}
                href={`/tags/${tag.slug}`}
                className="rounded-full border border-amber-700/20 bg-white/80 px-4 py-2 text-sm font-medium text-stone-800 transition hover:border-amber-500 hover:text-stone-950"
              >
                {tag.label}
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="grid gap-6 lg:grid-cols-[0.95fr_1.05fr]">
        <div className="rounded-[2rem] border border-white/10 bg-white/70 p-8 shadow-[0_20px_70px_rgba(15,23,42,0.08)] backdrop-blur">
          <h2 className="text-2xl font-semibold text-stone-950">
            Interesting people
          </h2>
          <p className="mt-3 text-stone-600">
            The second markdown collection uses a `url` property and turns the
            site favicon into the avatar for each person card.
          </p>
          <p className="mt-6 rounded-3xl bg-stone-950 px-5 py-4 font-mono text-sm text-stone-100">
            content/interesting-people/*.md
          </p>
        </div>

        <div className="rounded-[2rem] border border-white/10 bg-stone-950 p-8 text-stone-50 shadow-[0_30px_90px_rgba(15,23,42,0.28)]">
          <h2 className="text-2xl font-semibold">Suggested frontmatter</h2>
          <pre className="mt-6 overflow-x-auto rounded-3xl bg-white/5 p-5 text-sm leading-7 text-stone-100">
            <code>{`---
name: Adam Laycock
url: https://adamlaycock.ca/
role: Founder
company: Example Co
description: Short note about why this person is interesting.
tags: ["Writing", "Startups"]
---`}</code>
          </pre>
        </div>
      </section>

      <section className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-[2rem] border border-white/10 bg-[linear-gradient(135deg,_rgba(16,185,129,0.14),_rgba(255,255,255,0.8))] p-8 shadow-[0_20px_70px_rgba(16,185,129,0.12)]">
          <h2 className="text-2xl font-semibold text-stone-950">
            OSS Friends
          </h2>
          <p className="mt-3 text-stone-700">
            This collection is fetched live from the Formbricks OSS Friends API
            and rendered as external cards with favicons.
          </p>
          <p className="mt-6 rounded-3xl bg-white/70 px-5 py-4 font-mono text-sm text-stone-900">
            https://formbricks.com/api/oss-friends
          </p>
        </div>

        <div className="rounded-[2rem] border border-white/10 bg-white/70 p-8 shadow-[0_20px_70px_rgba(15,23,42,0.08)] backdrop-blur">
          <h2 className="text-2xl font-semibold text-stone-950">
            Bird watching notes
          </h2>
          <p className="mt-3 text-stone-600">
            Bird entries come from markdown files in `content/birds`, then get
            enriched with structured information, conservation status, images,
            and often audio from Wikipedia. You can still pin a Macaulay
            Library recording manually when you want a specific sound.
          </p>
          <pre className="mt-6 overflow-x-auto rounded-3xl bg-stone-950 p-5 text-sm leading-7 text-stone-100">
            <code>{`---
seenDate: 2026-04-02
description: First time I spotted this one near the lake.
image-url: https://images.example.com/greater-coucal.jpg
# Optional: tune the crop when using cover
image-position: center 30%
# Optional: add a specific Macaulay recording
audioAssetId: 123456789
---

Short field notes.`}</code>
          </pre>
          <p className="mt-4 text-sm text-stone-600">
            Name the file after the bird itself, for example
            {" `Greater Coucal.md` or `Black Kite.md` "}.
            The site uses that filename to find the Wikipedia entry, and if you
            add `image-url`, your manual image is shown instead of the fetched
            one. If the crop still feels off, add `image-position` with values
            like `center 25%`, `center top`, or `50% 35%`. Audio now comes from
            Wikipedia when available, and `audioAssetId` is only needed when
            you want to override it with a specific Macaulay recording.
          </p>
        </div>
      </section>

      <section className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-[2rem] border border-white/10 bg-[linear-gradient(135deg,_rgba(14,165,233,0.14),_rgba(255,255,255,0.82))] p-8 shadow-[0_20px_70px_rgba(14,165,233,0.12)]">
          <h2 className="text-2xl font-semibold text-stone-950">
            Musical instruments
          </h2>
          <p className="mt-3 text-stone-700">
            Songs are grouped under flute, piano, and drums. Each song can
            include notes, a recording URL, and markdown practice notes.
          </p>
          <p className="mt-6 rounded-3xl bg-white/70 px-5 py-4 font-mono text-sm text-stone-900">
            {"content/instruments/{flute|piano|drums}/*.md"}
          </p>
        </div>

        <div className="rounded-[2rem] border border-white/10 bg-stone-950 p-8 text-stone-50 shadow-[0_30px_90px_rgba(15,23,42,0.28)]">
          <h2 className="text-2xl font-semibold">Song frontmatter</h2>
          <pre className="mt-6 overflow-x-auto rounded-3xl bg-white/5 p-5 text-sm leading-7 text-stone-100">
            <code>{`---
title: Fur Elise
composer: Beethoven
difficulty: Intermediate
tempo: 120 BPM
key: A minor
notes: ["E4", "D#4", "E4", "D#4", "E4", "B4", "D4", "C4", "A4"]
pianoEmbedId: 2AkE0RAQG
recordingUrl: /audio/fur-elise-take-1.mp3
---

Practice notes, fingerings, and reminders.`}</code>
          </pre>
        </div>
      </section>
    </main>
  );
}
