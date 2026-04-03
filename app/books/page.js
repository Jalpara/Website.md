import BooksExplorer from "@/components/BooksExplorer";
import PageShell from "@/components/PageShell";
import SectionHeading from "@/components/SectionHeading";
import { getAllBooks } from "@/lib/content";

export const metadata = {
  title: "Books",
  description: "Browse books stored as markdown files in the Obsidian vault.",
};

export default function BooksPage() {
  const books = getAllBooks();
  const authors = Array.from(
    new Set(books.flatMap((book) => book.authors)),
  ).sort((a, b) => a.localeCompare(b));
  const categories = Array.from(
    new Set(books.flatMap((book) => book.categories)),
  ).sort((a, b) => a.localeCompare(b));

  return (
    <PageShell>
      <SectionHeading
        eyebrow="Library"
        title="Books from your Obsidian vault"
        description="The grid below is driven entirely by markdown frontmatter in `content/books`. Search, filter, and sort happen in code without a database."
      />
      <BooksExplorer books={books} authors={authors} categories={categories} />
    </PageShell>
  );
}
