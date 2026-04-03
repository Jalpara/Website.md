import Link from "next/link";
import { notFound } from "next/navigation";
import BookCard from "@/components/BookCard";
import SectionHeading from "@/components/SectionHeading";
import { getAllTags, getBooksByTag } from "@/lib/content";

export async function generateStaticParams() {
  return getAllTags().map((tag) => ({ tag: tag.slug }));
}

export async function generateMetadata({ params }) {
  const { tag } = await params;
  const currentTag = getAllTags().find((item) => item.slug === tag);

  return {
    title: currentTag ? `${currentTag.label} books` : "Tag",
    description: currentTag
      ? `Books filed under ${currentTag.label}.`
      : "Books by tag.",
  };
}

export default async function TagPage({ params }) {
  const { tag } = await params;
  const currentTag = getAllTags().find((item) => item.slug === tag);
  const books = getBooksByTag(tag);

  if (!currentTag) {
    notFound();
  }

  return (
    <main className="mx-auto flex w-full max-w-7xl flex-1 flex-col gap-10 px-6 py-16 sm:px-10 lg:px-12">
      <Link
        href="/books"
        className="text-sm font-medium text-stone-600 transition hover:text-stone-950"
      >
        Back to library
      </Link>
      <SectionHeading
        eyebrow="Tag View"
        title={currentTag ? currentTag.label : "Unknown tag"}
        description={`Showing ${books.length} ${
          books.length === 1 ? "book" : "books"
        } linked to this category.`}
      />
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3">
        {books.map((book) => (
          <BookCard key={book.slug} book={book} />
        ))}
      </div>
    </main>
  );
}
