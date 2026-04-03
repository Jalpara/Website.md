"use client";

import { useState } from "react";
import EmptyState from "@/components/EmptyState";
import WritingCard from "@/components/WritingCard";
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

function FilterBlock({ label, children }) {
  return (
    <div className="grid gap-2">
      <p className="text-sm font-medium">{label}</p>
      {children}
    </div>
  );
}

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
    <section className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Filter writing</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-4 md:grid-cols-[2fr_1fr_1fr_1fr]">
          <FilterBlock label="Search">
            <Input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search title, excerpt, or series"
            />
          </FilterBlock>
          <FilterBlock label="Tag">
            <Select value={selectedTag} onValueChange={setSelectedTag}>
              <SelectTrigger className="w-full">
                <SelectValue placeholder="All tags" />
              </SelectTrigger>
              <SelectContent>
                {tags.map((tag) => (
                  <SelectItem key={tag} value={tag}>
                    {tag}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </FilterBlock>
          <FilterBlock label="Series">
            <Select value={selectedSeries} onValueChange={setSelectedSeries}>
              <SelectTrigger className="w-full">
                <SelectValue placeholder="All series" />
              </SelectTrigger>
              <SelectContent>
                {series.map((entry) => (
                  <SelectItem key={entry} value={entry}>
                    {entry}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </FilterBlock>
          <FilterBlock label="Status">
            <Select value={selectedStatus} onValueChange={setSelectedStatus}>
              <SelectTrigger className="w-full">
                <SelectValue placeholder="All statuses" />
              </SelectTrigger>
              <SelectContent>
                {statuses.map((status) => (
                  <SelectItem key={status} value={status}>
                    {status}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </FilterBlock>
        </CardContent>
      </Card>

      <div className="flex items-center justify-between gap-4">
        <p className="text-sm text-muted-foreground">
          {visibleWritings.length}{" "}
          {visibleWritings.length === 1 ? "piece" : "pieces"}
        </p>
        <Button
          type="button"
          variant="outline"
          onClick={() => {
            setSearch("");
            setSelectedTag("");
            setSelectedSeries("");
            setSelectedStatus("");
          }}
        >
          Reset filters
        </Button>
      </div>

      {visibleWritings.length > 0 ? (
        <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
          {visibleWritings.map((writing) => (
            <WritingCard key={writing.slug} writing={writing} />
          ))}
        </div>
      ) : (
        <EmptyState
          title="No writing matches these filters"
          description="Adjust the search, tag, series, or status filters to broaden the results."
        />
      )}
    </section>
  );
}
