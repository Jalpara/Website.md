import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardHeader,
} from "@/components/ui/card";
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
    <Card className="gap-3 border-border/70 bg-background/90 py-4">
      <CardHeader className="px-4">
      <p className="text-xs font-semibold uppercase tracking-[0.24em] text-stone-500">
        {label}
      </p>
      </CardHeader>
      <CardContent className="px-4 pt-0">
      <p className="mt-2 text-sm leading-7 text-stone-700">{value}</p>
      </CardContent>
    </Card>
  );
}

export default async function BookDetailPage({ params }) {
  const { slug } = await params;
  const book = await getBookBySlug(slug);

  if (!book) {
    notFound();
  }

  return (
    <main className="flex w-full flex-1 flex-col gap-10 px-6 py-16 sm:px-10 lg:px-12">
      <Link
        href="/books"
        className="text-sm font-medium text-stone-600 transition hover:text-stone-950"
      >
        Back to library
      </Link>

      <section className="grid gap-10 lg:grid-cols-[380px_1fr] lg:items-start">
        <Card className="gap-0 overflow-hidden border-border/70 bg-background/90">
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
        </Card>

        <Card className="border-border/70 bg-background/90">
          <CardContent className="space-y-8 pt-6">
          <div className="space-y-4">
            <div className="flex flex-wrap gap-2">
              {book.category ? <Badge>{book.category}</Badge> : null}
              {book.publisher ? <Badge variant="outline">{book.publisher}</Badge> : null}
            </div>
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
                  className="inline-flex h-8 items-center justify-center rounded-md border border-border bg-background px-3 py-2 text-sm font-medium shadow-xs transition hover:bg-muted"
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
          </CardContent>
        </Card>
      </section>
    </main>
  );
}
