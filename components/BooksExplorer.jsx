"use client";

import { useMemo, useState } from "react";
import BookCard from "@/components/BookCard";
import EmptyState from "@/components/EmptyState";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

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

function FilterBlock({ label, children }) {
  return (
    <div className="grid gap-2">
      <p className="text-sm font-medium">{label}</p>
      {children}
    </div>
  );
}

export default function BooksExplorer({ books, authors, categories }) {
  const [search, setSearch] = useState("");
  const [selectedAuthor, setSelectedAuthor] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("");
  const [sort, setSort] = useState("title");

  const searchValue = search.trim().toLowerCase();
  const visibleBooks = useMemo(() => {
    const filteredBooks = books.filter((book) => {
      const matchesSearch = searchValue
        ? [book.title, book.subtitle, book.author, book.description]
            .filter(Boolean)
            .some((value) => value.toLowerCase().includes(searchValue))
        : true;
      const matchesAuthor = selectedAuthor && selectedAuthor !== "all"
        ? book.authors.includes(selectedAuthor)
        : true;
      const matchesCategory = selectedCategory && selectedCategory !== "all"
        ? book.categories.includes(selectedCategory)
        : true;

      return matchesSearch && matchesAuthor && matchesCategory;
    });

    return sortBooks(filteredBooks, sort);
  }, [books, searchValue, selectedAuthor, selectedCategory, sort]);

  return (
    <section className="space-y-6">
      <Card className="border-border/70 bg-background/90">
        <CardHeader>
          <CardTitle>Filter library</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-4 md:grid-cols-[2fr_1fr_1fr_1fr]">
          <FilterBlock label="Search">
            <Input
              value={search}
              onChange={(event) => {
                setSearch(event.target.value);
              }}
              placeholder="Search title, author, or description"
            />
          </FilterBlock>
          <FilterBlock label="Category">
            <Select
              value={selectedCategory || "all"}
              onValueChange={(value) => {
                setSelectedCategory(value);
              }}
            >
              <SelectTrigger className="w-full">
                <SelectValue placeholder="All categories" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All categories</SelectItem>
                {categories.map((category) => (
                  <SelectItem key={category} value={category}>
                    {category}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </FilterBlock>
          <FilterBlock label="Author">
            <Select
              value={selectedAuthor || "all"}
              onValueChange={(value) => {
                setSelectedAuthor(value);
              }}
            >
              <SelectTrigger className="w-full">
                <SelectValue placeholder="All authors" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All authors</SelectItem>
                {authors.map((author) => (
                  <SelectItem key={author} value={author}>
                    {author}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </FilterBlock>
          <FilterBlock label="Sort">
            <Select
              value={sort}
              onValueChange={(value) => {
                setSort(value);
              }}
            >
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Sort" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="title">Title (A-Z)</SelectItem>
                <SelectItem value="publishDate">Publish date (Newest)</SelectItem>
              </SelectContent>
            </Select>
          </FilterBlock>
        </CardContent>
      </Card>

      <div className="flex items-center justify-between gap-4">
        <p className="text-sm text-muted-foreground">
          {visibleBooks.length} {visibleBooks.length === 1 ? "book" : "books"}
        </p>
        <Button
          type="button"
          variant="outline"
          onClick={() => {
            setSearch("");
            setSelectedAuthor("");
            setSelectedCategory("");
            setSort("title");
          }}
        >
          Reset filters
        </Button>
      </div>

      {visibleBooks.length > 0 ? (
        <div className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-5">
          {visibleBooks.map((book) => (
            <BookCard key={book.slug} book={book} />
          ))}
        </div>
      ) : (
        <EmptyState
          title="No books match these filters"
          description="Adjust the search, author, or category filters to broaden the results."
        />
      )}
    </section>
  );
}
