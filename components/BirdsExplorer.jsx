"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import BirdCard from "@/components/BirdCard";
import EmptyState from "@/components/EmptyState";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

function ViewToggle({ view, onChange }) {
  return (
    <div className="flex items-center gap-2">
      <Button
        type="button"
        variant={view === "grid" ? "default" : "outline"}
        size="sm"
        onClick={() => onChange("grid")}
      >
        Grid
      </Button>
      <Button
        type="button"
        variant={view === "table" ? "default" : "outline"}
        size="sm"
        onClick={() => onChange("table")}
      >
        Table
      </Button>
    </div>
  );
}

export default function BirdsExplorer({ birds }) {
  const [view, setView] = useState("grid");
  const [search, setSearch] = useState("");

  const filteredBirds = useMemo(() => {
    const searchValue = search.trim().toLowerCase();

    return birds.filter((bird) => {
      if (!searchValue) {
        return true;
      }

      return [
        bird.name,
        bird.api?.structured?.scientificName,
        bird.api?.structured?.conservationStatus,
        bird.api?.description,
      ]
        .filter(Boolean)
        .some((value) => value.toLowerCase().includes(searchValue));
    });
  }, [birds, search]);

  function resetFilters() {
    setSearch("");
  }

  return (
    <section className="space-y-6">
      <Card className="border-border/70 bg-background/90">
        <CardHeader>
          <CardTitle>Explore bird notes</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-4 md:grid-cols-[minmax(0,1fr)_auto_auto]">
          <Input
            value={search}
            onChange={(event) => {
              setSearch(event.target.value);
            }}
            placeholder="Search bird, scientific name, or status"
          />
          <ViewToggle view={view} onChange={setView} />
          <Button type="button" variant="outline" onClick={resetFilters}>
            Reset
          </Button>
        </CardContent>
      </Card>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-muted-foreground">
          {filteredBirds.length} {filteredBirds.length === 1 ? "bird" : "birds"}
        </p>
      </div>

      {filteredBirds.length === 0 ? (
        <EmptyState
          title="No bird notes match these filters"
          description="Adjust the search query to broaden the results."
        />
      ) : view === "grid" ? (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
          {filteredBirds.map((bird) => (
            <BirdCard key={bird.slug} bird={bird} />
          ))}
        </div>
      ) : (
        <Card className="border-border/70 bg-background/90">
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Scientific Name</TableHead>
                  <TableHead>Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredBirds.map((bird) => (
                  <TableRow key={bird.slug}>
                    <TableCell className="font-medium">
                      <Link href={`/birds/${bird.slug}`} className="hover:underline">
                        {bird.name}
                      </Link>
                    </TableCell>
                    <TableCell className="text-muted-foreground">
                      {bird.api?.structured?.scientificName || "Unknown"}
                    </TableCell>
                    <TableCell className="text-muted-foreground">
                      {bird.api?.structured?.conservationStatus || "Unknown"}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      )}
    </section>
  );
}
