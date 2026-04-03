"use client";

import { useState } from "react";
import WritingCard from "@/components/WritingCard";

export default function WritingsExplorer({
  writings,
  tags,
  series,
  statuses,
}) {
  const [search, setSearch] = useState("");
  const [selectedTag, setSelectedTag] = useState("");
  const [selectedSeries, setSelectedSeries] = useState("");
  const [selectedStatus, setSelectedStatus] = useState("");

  const searchValue = search.trim().toLowerCase();
  const visibleWritings = writings.filter((writing) => {
    const matchesSearch = searchValue
      ? [writing.title, writing.excerpt, writing.description, writing.series]
          .filter(Boolean)
          .some((value) => value.toLowerCase().includes(searchValue))
      : true;
    const matchesTag = selectedTag ? writing.tags.includes(selectedTag) : true;
    const matchesSeries = selectedSeries
      ? writing.series === selectedSeries
      : true;
    const matchesStatus = selectedStatus
      ? writing.status === selectedStatus
      : true;

    return matchesSearch && matchesTag && matchesSeries && matchesStatus;
  });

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
            placeholder="Search title, excerpt, or series"
            className="w-full rounded-2xl border border-stone-200 bg-white px-4 py-3 text-sm text-stone-900 outline-none transition focus:border-amber-500"
          />
        </label>
        <label className="space-y-2">
          <span className="text-xs font-semibold uppercase tracking-[0.24em] text-stone-500">
            Tag
          </span>
          <select
            value={selectedTag}
            onChange={(event) => setSelectedTag(event.target.value)}
            className="w-full rounded-2xl border border-stone-200 bg-white px-4 py-3 text-sm text-stone-900 outline-none transition focus:border-amber-500"
          >
            <option value="">All tags</option>
            {tags.map((tag) => (
              <option key={tag} value={tag}>
                {tag}
              </option>
            ))}
          </select>
        </label>
        <label className="space-y-2">
          <span className="text-xs font-semibold uppercase tracking-[0.24em] text-stone-500">
            Series
          </span>
          <select
            value={selectedSeries}
            onChange={(event) => setSelectedSeries(event.target.value)}
            className="w-full rounded-2xl border border-stone-200 bg-white px-4 py-3 text-sm text-stone-900 outline-none transition focus:border-amber-500"
          >
            <option value="">All series</option>
            {series.map((entry) => (
              <option key={entry} value={entry}>
                {entry}
              </option>
            ))}
          </select>
        </label>
        <label className="space-y-2">
          <span className="text-xs font-semibold uppercase tracking-[0.24em] text-stone-500">
            Status
          </span>
          <select
            value={selectedStatus}
            onChange={(event) => setSelectedStatus(event.target.value)}
            className="w-full rounded-2xl border border-stone-200 bg-white px-4 py-3 text-sm text-stone-900 outline-none transition focus:border-amber-500"
          >
            <option value="">All statuses</option>
            {statuses.map((status) => (
              <option key={status} value={status}>
                {status}
              </option>
            ))}
          </select>
        </label>
      </div>

      <div className="flex items-center justify-between gap-4">
        <p className="text-sm text-stone-600">
          {visibleWritings.length}{" "}
          {visibleWritings.length === 1 ? "piece" : "pieces"}
        </p>
        <button
          type="button"
          onClick={() => {
            setSearch("");
            setSelectedTag("");
            setSelectedSeries("");
            setSelectedStatus("");
          }}
          className="rounded-full border border-stone-300 px-4 py-2 text-sm font-medium text-stone-700 transition hover:border-stone-900 hover:text-stone-950"
        >
          Reset filters
        </button>
      </div>

      {visibleWritings.length > 0 ? (
        <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
          {visibleWritings.map((writing) => (
            <WritingCard key={writing.slug} writing={writing} />
          ))}
        </div>
      ) : (
        <div className="rounded-[2rem] border border-dashed border-stone-300 bg-white/50 px-6 py-16 text-center">
          <h2 className="text-2xl font-semibold text-stone-900">
            No writing matches these filters
          </h2>
          <p className="mt-2 text-stone-600">
            Adjust the search, tag, series, or status filters to broaden the
            results.
          </p>
        </div>
      )}
    </section>
  );
}
