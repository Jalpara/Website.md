import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getAllPersonSlugs, getPersonBySlug } from "@/lib/content";

export const dynamic = "force-dynamic";

export async function generateStaticParams() {
  return (await getAllPersonSlugs()).map((slug) => ({ slug }));
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const person = await getPersonBySlug(slug);

  return {
    title: person ? person.name : "Person not found",
    description: person?.description || "Interesting person detail page.",
  };
}

export default async function PersonDetailPage({ params }) {
  const { slug } = await params;
  const person = await getPersonBySlug(slug);

  if (!person) {
    notFound();
  }

  return (
    <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-10 px-6 py-16 sm:px-10 lg:px-12">
      <Link
        href="/people"
        className="text-sm font-medium text-stone-600 transition hover:text-stone-950"
      >
        Back to people
      </Link>

      <article className="rounded-[2rem] border border-white/10 bg-white/70 p-8 shadow-[0_20px_70px_rgba(15,23,42,0.08)] backdrop-blur">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-start">
          <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-3xl border border-stone-200 bg-white">
            {person.faviconUrl ? (
              <Image
                src={person.faviconUrl}
                alt={`${person.name} favicon`}
                fill
                sizes="80px"
                className="object-contain p-4"
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center bg-[linear-gradient(135deg,_#f59e0b,_#78350f)] text-2xl font-semibold text-white">
                {person.name.charAt(0).toUpperCase()}
              </div>
            )}
          </div>

          <div className="min-w-0 flex-1">
            <h1 className="text-4xl font-semibold tracking-tight text-stone-950 sm:text-5xl">
              {person.name}
            </h1>
            {person.role || person.company ? (
              <p className="mt-3 text-lg text-stone-600">
                {[person.role, person.company].filter(Boolean).join(" at ")}
              </p>
            ) : null}
            {person.hostname ? (
              <p className="mt-3 text-sm font-medium uppercase tracking-[0.24em] text-amber-700">
                {person.hostname}
              </p>
            ) : null}
            {person.description ? (
              <p className="mt-4 max-w-3xl text-lg leading-8 text-stone-600">
                {person.description}
              </p>
            ) : null}
            {person.url ? (
              <a
                href={person.url}
                target="_blank"
                rel="noreferrer"
                className="mt-6 inline-flex rounded-full bg-stone-950 px-5 py-3 text-sm font-semibold text-stone-50 transition hover:bg-stone-800"
              >
                Visit website
              </a>
            ) : null}
          </div>
        </div>

        {person.tags.length > 0 ? (
          <div className="mt-8 flex flex-wrap gap-3">
            {person.tags.map((tag) => (
              <span
                key={tag}
                className="rounded-full border border-amber-700/20 bg-amber-50 px-4 py-2 text-sm font-medium text-stone-800"
              >
                {tag}
              </span>
            ))}
          </div>
        ) : null}

        {person.contentHtml ? (
          <div
            className="prose prose-stone mt-10 max-w-none prose-headings:font-semibold prose-a:text-amber-700"
            dangerouslySetInnerHTML={{ __html: person.contentHtml }}
          />
        ) : null}
      </article>
    </main>
  );
}
