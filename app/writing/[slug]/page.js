import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  formatDate,
  getAllWritingSlugs,
  getWritingBySlug,
} from "@/lib/content";

export async function generateStaticParams() {
  return getAllWritingSlugs().map((slug) => ({ slug }));
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const writing = await getWritingBySlug(slug);

  return {
    title: writing ? writing.title : "Writing not found",
    description: writing?.description || writing?.excerpt || "Writing detail page.",
  };
}

export default async function WritingDetailPage({ params }) {
  const { slug } = await params;
  const writing = await getWritingBySlug(slug);

  if (!writing) {
    notFound();
  }

  return (
    <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-10 px-6 py-16 sm:px-10 lg:px-12">
      <Link
        href="/writing"
        className="text-sm font-medium text-stone-600 transition hover:text-stone-950"
      >
        Back to writing
      </Link>

      <article className="rounded-[2rem] border border-white/10 bg-white/70 p-8 shadow-[0_20px_70px_rgba(15,23,42,0.08)] backdrop-blur">
        <div className="space-y-5">
          <div className="flex flex-wrap gap-2">
            {writing.status ? (
              <span className="rounded-full bg-stone-100 px-4 py-2 text-xs font-semibold uppercase tracking-[0.24em] text-stone-700">
                {writing.status}
              </span>
            ) : null}
            {writing.series ? (
              <span className="rounded-full bg-amber-50 px-4 py-2 text-sm font-medium text-amber-900">
                {writing.series}
              </span>
            ) : null}
          </div>

          <div>
            <h1 className="text-4xl font-semibold tracking-tight text-stone-950 sm:text-5xl">
              {writing.title}
            </h1>
            {writing.excerpt ? (
              <p className="mt-4 max-w-3xl text-lg leading-8 text-stone-600">
                {writing.excerpt}
              </p>
            ) : null}
          </div>

          <div className="flex flex-wrap gap-3 text-sm text-stone-500">
            {writing.publishDate ? (
              <span className="rounded-full bg-stone-100 px-4 py-2">
                Published {formatDate(writing.publishDate)}
              </span>
            ) : null}
            {writing.updatedDate ? (
              <span className="rounded-full bg-stone-100 px-4 py-2">
                Updated {formatDate(writing.updatedDate)}
              </span>
            ) : null}
          </div>

          {writing.tags.length > 0 ? (
            <div className="flex flex-wrap gap-3">
              {writing.tags.map((tag) => (
                <span
                  key={tag}
                  className="rounded-full border border-amber-700/20 bg-amber-50 px-4 py-2 text-sm font-medium text-stone-800"
                >
                  {tag}
                </span>
              ))}
            </div>
          ) : null}

          {writing.canonicalUrl ? (
            <a
              href={writing.canonicalUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex rounded-full bg-stone-950 px-5 py-3 text-sm font-semibold text-stone-50 transition hover:bg-stone-800"
            >
              Open canonical version
            </a>
          ) : null}
        </div>

        {writing.coverUrl ? (
          <div className="mt-10 overflow-hidden rounded-[2rem] border border-stone-200 bg-stone-100">
            <Image
              src={writing.coverUrl}
              alt={writing.title}
              width={1600}
              height={900}
              sizes="(min-width: 1024px) 900px, 100vw"
              className="h-auto w-full object-cover"
            />
          </div>
        ) : null}

        {writing.contentHtml ? (
          <div
            className="prose prose-stone mt-10 max-w-none prose-headings:font-semibold prose-a:text-amber-700"
            dangerouslySetInnerHTML={{ __html: writing.contentHtml }}
          />
        ) : null}
      </article>
    </main>
  );
}
