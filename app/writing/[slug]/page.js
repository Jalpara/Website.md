import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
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
    <main className="flex w-full flex-1 flex-col gap-10 px-6 py-16 sm:px-10 lg:px-12">
      <Link
        href="/writing"
        className="text-sm font-medium text-muted-foreground transition hover:text-foreground"
      >
        Back to writing
      </Link>

      <article>
        <Card className="border-border/70 bg-background/90">
          <CardHeader className="space-y-5">
          <div className="flex flex-wrap gap-2">
            {writing.status ? (
              <Badge variant="secondary" className="px-3 py-1 uppercase tracking-[0.24em]">
                {writing.status}
              </Badge>
            ) : null}
            {writing.series ? (
              <Badge variant="outline" className="px-3 py-1">
                {writing.series}
              </Badge>
            ) : null}
          </div>

          <div>
            <h1 className="text-4xl font-semibold tracking-tight text-foreground sm:text-5xl">
              {writing.title}
            </h1>
            {writing.excerpt ? (
              <p className="mt-4 max-w-3xl text-lg leading-8 text-muted-foreground">
                {writing.excerpt}
              </p>
            ) : null}
          </div>

          <div className="flex flex-wrap gap-3 text-sm text-muted-foreground">
            {writing.publishDate ? (
              <Badge variant="outline" className="px-3 py-1.5">
                Published {formatDate(writing.publishDate)}
              </Badge>
            ) : null}
            {writing.updatedDate ? (
              <Badge variant="outline" className="px-3 py-1.5">
                Updated {formatDate(writing.updatedDate)}
              </Badge>
            ) : null}
          </div>

          {writing.tags.length > 0 ? (
            <div className="flex flex-wrap gap-3">
              {writing.tags.map((tag) => (
                <Badge
                  key={tag}
                  variant="outline"
                  className="px-3 py-1.5 text-sm"
                >
                  {tag}
                </Badge>
              ))}
            </div>
          ) : null}

          {writing.canonicalUrl ? (
            <div>
              <Button
                render={
                  <a href={writing.canonicalUrl} target="_blank" rel="noreferrer" />
                }
              >
                Open canonical version
              </Button>
            </div>
          ) : null}
          </CardHeader>

        {writing.coverUrl ? (
          <CardContent className="pt-0">
            <div className="overflow-hidden rounded-2xl border border-border/70 bg-muted">
            <Image
              src={writing.coverUrl}
              alt={writing.title}
              width={1600}
              height={900}
              sizes="(min-width: 1024px) 900px, 100vw"
              className="h-auto w-full object-cover"
            />
            </div>
          </CardContent>
        ) : null}

        {writing.contentHtml ? (
          <CardContent className="pt-0">
            <div
              className="prose prose-stone max-w-none dark:prose-invert prose-headings:font-semibold prose-a:text-primary"
              dangerouslySetInnerHTML={{ __html: writing.contentHtml }}
            />
          </CardContent>
        ) : null}
        </Card>
      </article>
    </main>
  );
}
