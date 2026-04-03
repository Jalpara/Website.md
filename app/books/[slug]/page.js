import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  formatDate,
  getAllBookSlugs,
  getBookBySlug,
  slugify,
} from "@/lib/content";

export async function generateStaticParams() {
  return getAllBookSlugs().map((slug) => ({ slug }));
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const book = await getBookBySlug(slug);

  if (!book) {
    return {
      title: "Book not found",
    };
  }

  return {
    title: book.title,
    description: book.description || `Read details for ${book.title}.`,
  };
}

function DetailItem({ label, value }) {
  return (
    <div className="rounded-3xl border border-stone-200 bg-stone-50 p-4">
      <p className="text-xs font-semibold uppercase tracking-[0.24em] text-stone-500">
        {label}
      </p>
      <p className="mt-2 text-sm leading-7 text-stone-700">{value}</p>
    </div>
  );
}

export default async function BookDetailPage({ params }) {
  const { slug } = await params;
  const book = await getBookBySlug(slug);

  if (!book) {
    notFound();
  }

  return (
    <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-10 px-6 py-16 sm:px-10 lg:px-12">
      <Link
        href="/books"
        className="text-sm font-medium text-stone-600 transition hover:text-stone-950"
      >
        Back to library
      </Link>

      <section className="grid gap-10 lg:grid-cols-[380px_1fr] lg:items-start">
        <div className="relative overflow-hidden rounded-[2rem] border border-white/10 bg-stone-200 shadow-[0_30px_90px_rgba(15,23,42,0.16)]">
          {book.coverUrl ? (
            <Image
              src={book.coverUrl}
              alt={`Cover for ${book.title}`}
              width={760}
              height={950}
              sizes="(min-width: 1024px) 380px, 100vw"
              className="aspect-[4/5] h-full w-full object-cover"
            />
          ) : (
            <div className="flex aspect-[4/5] items-center justify-center bg-[radial-gradient(circle_at_top,_rgba(255,255,255,0.18),_transparent_55%),linear-gradient(135deg,_#3f3f46,_#18181b)] p-8 text-center text-3xl font-semibold text-white">
              {book.title}
            </div>
          )}
        </div>

        <article className="space-y-8 rounded-[2rem] border border-white/10 bg-white/70 p-8 shadow-[0_20px_70px_rgba(15,23,42,0.08)] backdrop-blur">
          <div className="space-y-4">
            <p className="text-sm font-semibold uppercase tracking-[0.3em] text-amber-700">
              {book.category}
            </p>
            <div>
              <h1 className="text-4xl font-semibold tracking-tight text-stone-950 sm:text-5xl">
                {book.title}
              </h1>
              {book.subtitle ? (
                <p className="mt-3 text-xl text-stone-600">{book.subtitle}</p>
              ) : null}
            </div>
            <p className="text-lg leading-8 text-stone-700">
              {book.authors.join(", ")}
            </p>
            {book.description ? (
              <p className="max-w-3xl text-lg leading-8 text-stone-600">
                {book.description}
              </p>
            ) : null}
          </div>

          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <DetailItem label="Published" value={formatDate(book.publishDate)} />
            <DetailItem
              label="Pages"
              value={book.totalPage ? `${book.totalPage} pages` : "Unknown"}
            />
            <DetailItem
              label="Publisher"
              value={book.publisher || "Unknown publisher"}
            />
            <DetailItem label="ISBN-13" value={book.isbn13 || "Not set"} />
          </div>

          {book.categories.length > 0 ? (
            <div className="flex flex-wrap gap-3">
              {book.categories.map((category) => (
                <Link
                  key={category}
                  href={`/tags/${slugify(category)}`}
                  className="rounded-full border border-amber-700/20 bg-amber-50 px-4 py-2 text-sm font-medium text-stone-800 transition hover:border-amber-500 hover:text-stone-950"
                >
                  {category}
                </Link>
              ))}
            </div>
          ) : null}

          {book.contentHtml ? (
            <div
              className="prose prose-stone max-w-none prose-headings:font-semibold prose-a:text-amber-700"
              dangerouslySetInnerHTML={{ __html: book.contentHtml }}
            />
          ) : null}
        </article>
      </section>
    </main>
  );
}
