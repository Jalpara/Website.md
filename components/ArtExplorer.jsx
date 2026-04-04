"use client";

import { useMemo, useState } from "react";
import ArtCard from "@/components/ArtCard";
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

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

function ArtCollection({ artworks, view }) {
  if (artworks.length === 0) {
    return (
      <EmptyState
        title="No artworks match these filters"
        description="Adjust the search to broaden the results."
      />
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-muted-foreground">
          {artworks.length} {artworks.length === 1 ? "piece" : "pieces"}
        </p>
      </div>

      {view === "grid" ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {artworks.map((artwork) => (
            <ArtCard key={artwork.slug} artwork={artwork} />
          ))}
        </div>
      ) : (
        <Card className="border-border/70 bg-background/90">
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Title</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead>Tools</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {artworks.map((artwork) => (
                  <TableRow key={artwork.slug}>
                    <TableCell className="font-medium">{artwork.title}</TableCell>
                    <TableCell className="text-muted-foreground">
                      {artwork.status || "Unknown"}
                    </TableCell>
                    <TableCell className="text-muted-foreground">
                      {artwork.dateLabel || "Unknown"}
                    </TableCell>
                    <TableCell className="text-muted-foreground">
                      {artwork.tools.join(", ") || "None"}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

export default function ArtExplorer({ pixelArt, sketches }) {
  const [search, setSearch] = useState("");
  const [view, setView] = useState("grid");

  const filteredPixelArt = useMemo(() => {
    const searchValue = search.trim().toLowerCase();

    return pixelArt.filter((artwork) => {
      if (!searchValue) {
        return true;
      }

      return [artwork.title, artwork.description, artwork.status, ...artwork.tools]
        .filter(Boolean)
        .some((value) => value.toLowerCase().includes(searchValue));
    });
  }, [pixelArt, search]);

  const filteredSketches = useMemo(() => {
    const searchValue = search.trim().toLowerCase();

    return sketches.filter((artwork) => {
      if (!searchValue) {
        return true;
      }

      return [artwork.title, artwork.description, artwork.status, ...artwork.tools]
        .filter(Boolean)
        .some((value) => value.toLowerCase().includes(searchValue));
    });
  }, [sketches, search]);

  function resetFilters() {
    setSearch("");
    setView("grid");
  }

  return (
    <section className="space-y-6">
      <Card className="border-border/70 bg-background/90">
        <CardHeader>
          <CardTitle>Browse artwork</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-4 md:grid-cols-[minmax(0,1fr)_auto_auto]">
          <Input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search title, tool, or status"
          />
          <ViewToggle view={view} onChange={setView} />
          <Button type="button" variant="outline" onClick={resetFilters}>
            Reset
          </Button>
        </CardContent>
      </Card>

      <Tabs defaultValue="pixel-art" className="space-y-6">
        <TabsList>
          <TabsTrigger value="pixel-art">Pixel Art</TabsTrigger>
          <TabsTrigger value="sketches">Sketches</TabsTrigger>
        </TabsList>
        <TabsContent value="pixel-art">
          <ArtCollection artworks={filteredPixelArt} view={view} />
        </TabsContent>
        <TabsContent value="sketches">
          <ArtCollection artworks={filteredSketches} view={view} />
        </TabsContent>
      </Tabs>
    </section>
  );
}
