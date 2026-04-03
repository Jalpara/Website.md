"use client";

import { useState } from "react";
import BookCard from "@/components/BookCard";

function sortBooks(books, sort) {
  const sortedBooks = [...books];

  sortedBooks.sort((firstBook, secondBook) => {
    if (sort === "publishDate") {
      const firstTime = firstBook.publishDate
        ? new Date(firstBook.publishDate).getTime()
        : 0;
      const secondTime = secondBook.publishDate
        ? new Date(secondBook.publishDate).getTime()
        : 0;

      return secondTime - firstTime;
    }

    return firstBook.title.localeCompare(secondBook.title);
  });

  return sortedBooks;
}

export default function BooksExplorer({ books, authors, categories }) {
  const [search, setSearch] = useState("");
  const [selectedAuthor, setSelectedAuthor] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("");
  const [sort, setSort] = useState("title");

  const searchValue = search.trim().toLowerCase();
  const filteredBooks = books.filter((book) => {
    const matchesSearch = searchValue
      ? [book.title, book.subtitle, book.author, book.description]
          .filter(Boolean)
          .some((value) => value.toLowerCase().includes(searchValue))
      : true;
    const matchesAuthor = selectedAuthor
      ? book.authors.includes(selectedAuthor)
      : true;
    const matchesCategory = selectedCategory
      ? book.categories.includes(selectedCategory)
      : true;

    return matchesSearch && matchesAuthor && matchesCategory;
  });
  const visibleBooks = sortBooks(filteredBooks, sort);

  return (
    <section className="space-y-8">
      <div className="grid gap-4 rounded-[2rem] border border-white/10 bg-white/70 p-5 shadow-[0_20px_70px_rgba(15,23,42,0.08)] backdrop-blur md:grid-cols-[2fr_1fr_1fr_1fr]">
        <label className="space-y-2">
          <span className="text-xs font-semibold uppercase tracking-[0.24em] text-stone-500">
            Search
          </span>
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search title, author, or description"
            className="w-full rounded-2xl border border-stone-200 bg-white px-4 py-3 text-sm text-stone-900 outline-none transition focus:border-amber-500"
          />
        </label>
        <label className="space-y-2">
          <span className="text-xs font-semibold uppercase tracking-[0.24em] text-stone-500">
            Category
          </span>
          <select
            value={selectedCategory}
            onChange={(event) => setSelectedCategory(event.target.value)}
            className="w-full rounded-2xl border border-stone-200 bg-white px-4 py-3 text-sm text-stone-900 outline-none transition focus:border-amber-500"
          >
            <option value="">All categories</option>
            {categories.map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>
        </label>
        <label className="space-y-2">
          <span className="text-xs font-semibold uppercase tracking-[0.24em] text-stone-500">
            Author
          </span>
          <select
            value={selectedAuthor}
            onChange={(event) => setSelectedAuthor(event.target.value)}
            className="w-full rounded-2xl border border-stone-200 bg-white px-4 py-3 text-sm text-stone-900 outline-none transition focus:border-amber-500"
          >
            <option value="">All authors</option>
            {authors.map((author) => (
              <option key={author} value={author}>
                {author}
              </option>
            ))}
          </select>
        </label>
        <label className="space-y-2">
          <span className="text-xs font-semibold uppercase tracking-[0.24em] text-stone-500">
            Sort
          </span>
          <select
            value={sort}
            onChange={(event) => setSort(event.target.value)}
            className="w-full rounded-2xl border border-stone-200 bg-white px-4 py-3 text-sm text-stone-900 outline-none transition focus:border-amber-500"
          >
            <option value="title">Title (A-Z)</option>
            <option value="publishDate">Publish date (Newest)</option>
          </select>
        </label>
      </div>

      <div className="flex items-center justify-between gap-4">
        <p className="text-sm text-stone-600">
          {visibleBooks.length} {visibleBooks.length === 1 ? "book" : "books"}
        </p>
        <button
          type="button"
          onClick={() => {
            setSearch("");
            setSelectedAuthor("");
            setSelectedCategory("");
            setSort("title");
          }}
          className="rounded-full border border-stone-300 px-4 py-2 text-sm font-medium text-stone-700 transition hover:border-stone-900 hover:text-stone-950"
        >
          Reset filters
        </button>
      </div>

      {visibleBooks.length > 0 ? (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {visibleBooks.map((book) => (
            <BookCard key={book.slug} book={book} />
          ))}
        </div>
      ) : (
        <div className="rounded-[2rem] border border-dashed border-stone-300 bg-white/50 px-6 py-16 text-center">
          <h2 className="text-2xl font-semibold text-stone-900">
            No books match these filters
          </h2>
          <p className="mt-2 text-stone-600">
            Adjust the search, author, or category filters to broaden the
            results.
          </p>
        </div>
      )}
    </section>
  );
}
