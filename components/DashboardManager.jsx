"use client";

import Image from "next/image";
import { useMemo, useState, useTransition } from "react";
import {
  AlertTriangle,
  FilePlus2,
  ImageUp,
  RefreshCw,
  Save,
  Search,
  Trash2,
} from "lucide-react";
import DashboardAuthPanel from "@/components/DashboardAuthPanel";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";

function formatDate(value) {
  if (!value) {
    return "Unknown";
  }

  return new Date(value).toLocaleString("en", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

function getEmptyDraft(collection) {
  return {
    slug: "",
    fileName: "",
    frontmatterText: collection?.frontmatterTemplate ?? "",
    body: "",
    isNew: true,
  };
}

function upsertFrontmatterField(source, field, value) {
  const normalized = source || "";
  const escapedField = field.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const pattern = new RegExp(`^${escapedField}:.*$`, "m");
  const nextLine = `${field}: ${value}`;

  if (pattern.test(normalized)) {
    return normalized.replace(pattern, nextLine);
  }

  return normalized.trim() ? `${normalized.trim()}\n${nextLine}` : nextLine;
}

export default function DashboardManager({
  currentUser,
  initialCollections,
  initialCollectionKey,
}) {
  const [collections, setCollections] = useState(initialCollections);
  const [selectedCollectionKey, setSelectedCollectionKey] = useState(
    initialCollectionKey || initialCollections[0]?.key || "",
  );
  const [draft, setDraft] = useState(() =>
    getEmptyDraft(
      initialCollections.find((collection) => collection.key === initialCollectionKey) ??
        initialCollections[0],
    ),
  );
  const [statusMessage, setStatusMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [entryFilter, setEntryFilter] = useState("");
  const [bookQuery, setBookQuery] = useState("");
  const [bookResults, setBookResults] = useState([]);
  const [bookSearchError, setBookSearchError] = useState("");
  const [birdQuery, setBirdQuery] = useState("");
  const [birdResults, setBirdResults] = useState([]);
  const [birdSearchError, setBirdSearchError] = useState("");
  const [isBookDialogOpen, setIsBookDialogOpen] = useState(false);
  const [isBirdDialogOpen, setIsBirdDialogOpen] = useState(false);
  const [isUploadPending, setIsUploadPending] = useState(false);
  const [isBookSearchPending, startBookSearchTransition] = useTransition();
  const [isBirdSearchPending, startBirdSearchTransition] = useTransition();
  const [isPending, startTransition] = useTransition();

  const selectedCollection = useMemo(
    () =>
      collections.find((collection) => collection.key === selectedCollectionKey) ??
      null,
    [collections, selectedCollectionKey],
  );
  const filteredEntries = useMemo(() => {
    if (!selectedCollection) {
      return [];
    }

    const normalizedFilter = entryFilter.trim().toLowerCase();

    if (!normalizedFilter) {
      return selectedCollection.entries;
    }

    return selectedCollection.entries.filter((entry) =>
      [entry.title, entry.fileName, entry.summary]
        .filter(Boolean)
        .some((value) => value.toLowerCase().includes(normalizedFilter)),
    );
  }, [entryFilter, selectedCollection]);

  const canCreateManualEntry =
    selectedCollectionKey !== "books" && selectedCollectionKey !== "birds";

  async function loadEntry(collectionKey, slug) {
    setErrorMessage("");
    setStatusMessage("");

    const params = new URLSearchParams({ collection: collectionKey, slug });

    startTransition(async () => {
      const response = await fetch(`/api/dashboard/content?${params.toString()}`, {
        cache: "no-store",
      });
      const payload = await response.json();

      if (!response.ok) {
        setErrorMessage(payload?.error || "Failed to load entry.");
        return;
      }

      setDraft({
        slug: payload.entry.slug,
        fileName: payload.entry.fileName,
        frontmatterText: payload.entry.frontmatterText,
        body: payload.entry.body,
        isNew: false,
      });
    });
  }

  async function refreshCollections() {
    const response = await fetch("/api/dashboard/content", { cache: "no-store" });
    const payload = await response.json();

    if (!response.ok) {
      setErrorMessage(payload?.error || "Failed to refresh collections.");
      return;
    }

    setCollections(payload.collections);
  }

  function syncCollectionEntry(collectionKey, updatedEntry) {
    setCollections((currentCollections) =>
      currentCollections.map((collection) => {
        if (collection.key !== collectionKey) {
          return collection;
        }

        const otherEntries = collection.entries.filter(
          (entry) => entry.slug !== updatedEntry.slug,
        );

        return {
          ...collection,
          entries: [updatedEntry, ...otherEntries].sort(
            (firstEntry, secondEntry) =>
              new Date(secondEntry.updatedAt).getTime() -
              new Date(firstEntry.updatedAt).getTime(),
          ),
          count: otherEntries.length + 1,
        };
      }),
    );
  }

  function applyBookSearchResult(result) {
    setSelectedCollectionKey("books");
    setDraft({
      slug: "",
      fileName: result.fileName,
      frontmatterText: result.frontmatterText,
      body: result.body,
      isNew: true,
    });
    setIsBookDialogOpen(false);
    setStatusMessage(`Prefilled "${result.title}" from Google Books.`);
    setErrorMessage("");
  }

  async function createBookFromSearch(result) {
    setErrorMessage("");
    setStatusMessage("");

    const response = await fetch("/api/dashboard/content", {
      method: "POST",
      headers: {
        "content-type": "application/json",
      },
      body: JSON.stringify({
        collection: "books",
        fileName: result.fileName,
        frontmatterText: result.frontmatterText,
        body: result.body,
      }),
    });
    const payload = await response.json();

    if (!response.ok) {
      setErrorMessage(payload?.error || "Failed to create book entry.");
      return;
    }

    syncCollectionEntry("books", payload.entry);
    setSelectedCollectionKey("books");
    setDraft({
      slug: payload.entry.slug,
      fileName: payload.entry.fileName,
      frontmatterText: result.frontmatterText,
      body: result.body,
      isNew: false,
    });
    setIsBookDialogOpen(false);
    setStatusMessage(`Added "${result.title}" from Google Books.`);
  }

  function applyBirdSearchResult(result) {
    setSelectedCollectionKey("birds");
    setDraft({
      slug: "",
      fileName: result.fileName,
      frontmatterText: result.frontmatterText,
      body: result.body,
      isNew: true,
    });
    setIsBirdDialogOpen(false);
    setStatusMessage(`Prefilled "${result.name}" from bird search.`);
    setErrorMessage("");
  }

  async function createBirdFromSearch(result) {
    setErrorMessage("");
    setStatusMessage("");

    const response = await fetch("/api/dashboard/content", {
      method: "POST",
      headers: {
        "content-type": "application/json",
      },
      body: JSON.stringify({
        collection: "birds",
        fileName: result.fileName,
        frontmatterText: result.frontmatterText,
        body: result.body,
      }),
    });
    const payload = await response.json();

    if (!response.ok) {
      setErrorMessage(payload?.error || "Failed to create bird entry.");
      return;
    }

    syncCollectionEntry("birds", payload.entry);
    setSelectedCollectionKey("birds");
    setDraft({
      slug: payload.entry.slug,
      fileName: payload.entry.fileName,
      frontmatterText: result.frontmatterText,
      body: result.body,
      isNew: false,
    });
    setIsBirdDialogOpen(false);
    setStatusMessage(`Added "${result.name}" from bird search.`);
  }

  function handleBookSearch() {
    const normalizedQuery = bookQuery.trim();

    if (!normalizedQuery) {
      setBookResults([]);
      setBookSearchError("");
      return;
    }

    setBookSearchError("");

    startBookSearchTransition(async () => {
      const response = await fetch(
        `/api/dashboard/books/search?q=${encodeURIComponent(normalizedQuery)}`,
        { cache: "no-store" },
      );
      const payload = await response.json();

      if (!response.ok) {
        setBookSearchError(payload?.error || "Failed to search books.");
        setBookResults([]);
        return;
      }

      setBookResults(Array.isArray(payload?.results) ? payload.results : []);
    });
  }

  function handleBirdSearch() {
    const normalizedQuery = birdQuery.trim();

    if (!normalizedQuery) {
      setBirdResults([]);
      setBirdSearchError("");
      return;
    }

    setBirdSearchError("");

    startBirdSearchTransition(async () => {
      const response = await fetch(
        `/api/dashboard/birds/search?q=${encodeURIComponent(normalizedQuery)}`,
        { cache: "no-store" },
      );
      const payload = await response.json();

      if (!response.ok) {
        setBirdSearchError(payload?.error || "Failed to search birds.");
        setBirdResults([]);
        return;
      }

      setBirdResults(Array.isArray(payload?.results) ? payload.results : []);
    });
  }

  async function handleSave() {
    if (!selectedCollection) {
      return;
    }

    setErrorMessage("");
    setStatusMessage("");

    const response = await fetch("/api/dashboard/content", {
      method: draft.isNew ? "POST" : "PATCH",
      headers: {
        "content-type": "application/json",
      },
      body: JSON.stringify({
        collection: selectedCollection.key,
        slug: draft.slug,
        fileName: draft.fileName,
        frontmatterText: draft.frontmatterText,
        body: draft.body,
      }),
    });
    const payload = await response.json();

    if (!response.ok) {
      setErrorMessage(payload?.error || "Failed to save entry.");
      return;
    }

    syncCollectionEntry(selectedCollection.key, payload.entry);
    setDraft((currentDraft) => ({
      ...currentDraft,
      slug: payload.entry.slug,
      fileName: payload.entry.fileName,
      isNew: false,
    }));
    setStatusMessage(draft.isNew ? "Entry created." : "Entry updated.");
  }

  async function handleDelete() {
    if (!selectedCollection || draft.isNew || !draft.slug) {
      return;
    }

    const confirmed = window.confirm(
      `Delete ${draft.fileName}? This removes the markdown file from the collection.`,
    );

    if (!confirmed) {
      return;
    }

    setErrorMessage("");
    setStatusMessage("");

    const response = await fetch("/api/dashboard/content", {
      method: "DELETE",
      headers: {
        "content-type": "application/json",
      },
      body: JSON.stringify({
        collection: selectedCollection.key,
        slug: draft.slug,
      }),
    });
    const payload = await response.json();

    if (!response.ok) {
      setErrorMessage(payload?.error || "Failed to delete entry.");
      return;
    }

    setCollections((currentCollections) =>
      currentCollections.map((collection) => {
        if (collection.key !== selectedCollection.key) {
          return collection;
        }

        const nextEntries = collection.entries.filter((entry) => entry.slug !== draft.slug);

        return {
          ...collection,
          entries: nextEntries,
          count: nextEntries.length,
        };
      }),
    );
    setDraft(getEmptyDraft(selectedCollection));
    setStatusMessage("Entry deleted.");
  }

  async function handleArtworkUpload(event, collection) {
    const file = event.target.files?.[0];

    if (!file) {
      return;
    }

    setIsUploadPending(true);
    setErrorMessage("");

    try {
      const formData = new FormData();
      formData.set("collection", collection.key);
      formData.set("file", file);

      const response = await fetch("/api/dashboard/artwork-upload", {
        method: "POST",
        body: formData,
      });
      const payload = await response.json();

      if (!response.ok) {
        setErrorMessage(payload?.error || "Failed to upload artwork image.");
        return;
      }

      setDraft((currentDraft) => ({
        ...currentDraft,
        frontmatterText: upsertFrontmatterField(
          currentDraft.frontmatterText,
          "image-url",
          payload.url,
        ),
      }));
      setStatusMessage("Artwork image uploaded and linked.");
    } finally {
      setIsUploadPending(false);
      event.target.value = "";
    }
  }

  function renderCollectionWorkspace(collection) {
    if (!collection) {
      return null;
    }

    const isCurrentCollection = selectedCollectionKey === collection.key;
    const currentDraft = isCurrentCollection ? draft : getEmptyDraft(collection);

    return (
      <div className="space-y-4">
        <Card className="border-border/70 bg-background/90">
          <CardHeader className="gap-4">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <CardTitle>{collection.label}</CardTitle>
                <CardDescription>
                  Manage markdown entries for {collection.route}.
                </CardDescription>
              </div>
              <div className="flex flex-wrap gap-2">
                <Button variant="outline" size="sm" onClick={refreshCollections}>
                  <RefreshCw className="size-4" />
                  Refresh
                </Button>
                {canCreateManualEntry ? (
                  <Button
                    onClick={() => {
                      setSelectedCollectionKey(collection.key);
                      setDraft(getEmptyDraft(collection));
                      setErrorMessage("");
                      setStatusMessage("");
                    }}
                    size="sm"
                  >
                    <FilePlus2 className="size-4" />
                    New {collection.label} Entry
                  </Button>
                ) : null}
                {collection.key === "books" ? (
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => setIsBookDialogOpen(true)}
                  >
                    <Search className="size-4" />
                    Add Book By Search
                  </Button>
                ) : null}
                {collection.key === "birds" ? (
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => setIsBirdDialogOpen(true)}
                  >
                    <Search className="size-4" />
                    Add Bird By Search
                  </Button>
                ) : null}
              </div>
            </div>
            <div className="max-w-md space-y-2">
              <label className="text-sm font-medium text-foreground">
                Search entries
              </label>
              <Input
                value={entryFilter}
                onChange={(event) => setEntryFilter(event.target.value)}
                placeholder={`Filter ${collection.label.toLowerCase()} by title or file name`}
              />
            </div>
          </CardHeader>
        </Card>

        <div className="grid gap-4 xl:grid-cols-[360px_minmax(0,1fr)]">
          <Card className="border-border/70 bg-background/90">
            <CardContent className="px-0">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="px-6">Title</TableHead>
                    <TableHead className="px-6">Updated</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredEntries.length > 0 ? (
                    filteredEntries.map((entry) => (
                      <TableRow
                        key={entry.slug}
                        className={cn(
                          "cursor-pointer",
                          isCurrentCollection &&
                            !draft.isNew &&
                            draft.slug === entry.slug &&
                            "bg-muted/50",
                        )}
                        onClick={() => {
                          setSelectedCollectionKey(collection.key);
                          loadEntry(collection.key, entry.slug);
                        }}
                      >
                        <TableCell className="max-w-[180px] whitespace-normal px-6">
                          <p className="font-medium text-foreground">{entry.title}</p>
                          <p className="text-xs text-muted-foreground">
                            {entry.fileName}
                          </p>
                        </TableCell>
                        <TableCell className="px-6 text-xs text-muted-foreground">
                          {formatDate(entry.updatedAt)}
                        </TableCell>
                      </TableRow>
                    ))
                  ) : (
                    <TableRow>
                      <TableCell
                        colSpan={2}
                        className="py-6 text-center text-sm text-muted-foreground"
                      >
                        No entries matched that search.
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>

          <Card className="border-border/70 bg-background/90">
          <CardHeader>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <CardTitle>
                  {currentDraft.isNew
                    ? `Create ${collection.label} entry`
                    : `Editing ${currentDraft.fileName}`}
                </CardTitle>
                <CardDescription>
                  Frontmatter and markdown body for {collection.label}.
                </CardDescription>
              </div>
              <div className="flex flex-wrap gap-2">
                {!currentDraft.isNew && isCurrentCollection ? (
                  <Button variant="outline" onClick={handleDelete}>
                    <Trash2 className="size-4" />
                    Delete
                  </Button>
                ) : null}
                <Button
                  onClick={() => {
                    setSelectedCollectionKey(collection.key);
                    handleSave();
                  }}
                >
                  <Save className="size-4" />
                  Save
                </Button>
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            {statusMessage && isCurrentCollection ? (
              <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-900 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-100">
                {statusMessage}
              </div>
            ) : null}
            {errorMessage && isCurrentCollection ? (
              <div className="rounded-xl border border-destructive/20 bg-destructive/10 px-4 py-3 text-sm text-destructive">
                {errorMessage}
              </div>
            ) : null}
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <label className="text-sm font-medium text-foreground">File name</label>
                <Input
                  value={currentDraft.fileName}
                  onChange={(event) => {
                    setSelectedCollectionKey(collection.key);
                    setDraft((currentDraftState) => ({
                      ...currentDraftState,
                      fileName: event.target.value,
                    }));
                  }}
                  placeholder="Entry name.md"
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-foreground">Collection route</label>
                <Input value={collection.route} disabled />
              </div>
            </div>

            <Separator />

            <div className="space-y-2">
              <label className="text-sm font-medium text-foreground">Frontmatter</label>
              <Textarea
                className="min-h-64 font-mono text-sm"
                value={currentDraft.frontmatterText}
                onChange={(event) => {
                  setSelectedCollectionKey(collection.key);
                  setDraft((currentDraftState) => ({
                    ...currentDraftState,
                    frontmatterText: event.target.value,
                  }));
                }}
              />
            </div>

            {collection.key === "art-pixel" || collection.key === "art-sketches" ? (
              <div className="space-y-2">
                <label className="text-sm font-medium text-foreground">
                  Artwork image
                </label>
                <div className="flex flex-wrap items-center gap-3">
                  <Input
                    type="file"
                    accept="image/*"
                    onChange={(event) => handleArtworkUpload(event, collection)}
                    disabled={isUploadPending}
                    className="max-w-md"
                  />
                  <div className="inline-flex items-center gap-2 text-sm text-muted-foreground">
                    <ImageUp className="size-4" />
                    {isUploadPending
                      ? "Uploading image..."
                      : "Uploads are stored under /public/uploads/artwork"}
                  </div>
                </div>
              </div>
            ) : null}

            <div className="space-y-2">
              <label className="text-sm font-medium text-foreground">Markdown body</label>
              <Textarea
                className="min-h-80 font-mono text-sm"
                value={currentDraft.body}
                onChange={(event) => {
                  setSelectedCollectionKey(collection.key);
                  setDraft((currentDraftState) => ({
                    ...currentDraftState,
                    body: event.target.value,
                  }));
                }}
              />
            </div>

            <div className="rounded-xl border border-border/70 bg-muted/20 p-4 text-sm text-muted-foreground">
              {isPending && isCurrentCollection
                ? "Loading entry..."
                : `Manage ${collection.count} entries in ${collection.label}.`}
            </div>
          </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  if (!currentUser || !currentUser.isAdmin) {
    return (
      <div className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-6 px-4 py-10 md:px-6">
        <Card className="border-border/70 bg-background/90">
          <CardHeader>
            <CardTitle>Owner-only dashboard</CardTitle>
            <CardDescription>
              Public pages stay clean. Admin sign-in and content operations live here.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <DashboardAuthPanel currentUser={currentUser} />
          </CardContent>
        </Card>

        {currentUser && !currentUser.isAdmin ? (
          <Card className="border-amber-200 bg-amber-50 dark:border-amber-500/30 dark:bg-amber-500/10">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-amber-900 dark:text-amber-100">
                <AlertTriangle className="size-4" />
                Access denied
              </CardTitle>
              <CardDescription className="text-amber-800 dark:text-amber-200/80">
                This dashboard is locked to the site owner.
              </CardDescription>
            </CardHeader>
          </Card>
        ) : null}
      </div>
    );
  }

  return (
    <div className="mx-auto flex w-full max-w-[1600px] flex-1 flex-col gap-6 px-4 py-8 md:px-6">
      <Dialog open={isBookDialogOpen} onOpenChange={setIsBookDialogOpen}>
        <DialogContent className="flex max-h-[85vh] flex-col overflow-hidden sm:max-w-3xl">
          <DialogHeader>
            <DialogTitle>Add book by search</DialogTitle>
            <DialogDescription>
              Search Google Books and either prefill the draft or create the book entry immediately.
            </DialogDescription>
          </DialogHeader>
          <div className="min-h-0 flex-1 space-y-4 overflow-y-auto pr-1">
            <div className="flex gap-2">
              <Input
                value={bookQuery}
                onChange={(event) => setBookQuery(event.target.value)}
                placeholder="Search by title, author, publisher, or ISBN"
                onKeyDown={(event) => {
                  if (event.key === "Enter") {
                    event.preventDefault();
                    handleBookSearch();
                  }
                }}
              />
              <Button
                type="button"
                variant="outline"
                onClick={handleBookSearch}
                disabled={isBookSearchPending}
              >
                <Search className="size-4" />
                Search
              </Button>
            </div>
            {bookSearchError ? (
              <p className="text-sm text-destructive">{bookSearchError}</p>
            ) : null}
            {isBookSearchPending ? (
              <p className="text-sm text-muted-foreground">Searching books...</p>
            ) : null}
            {bookResults.length > 0 ? (
              <div className="space-y-2">
                {bookResults.map((result) => (
                  <div
                    key={result.id}
                    className="rounded-xl border border-border/70 bg-background/90 p-4"
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex min-w-0 gap-4">
                        {result.coverUrl ? (
                          <div className="relative h-28 w-20 overflow-hidden rounded-lg border border-border/70">
                            <Image
                              src={result.coverUrl}
                              alt={result.title}
                              fill
                              className="object-cover"
                              sizes="80px"
                            />
                          </div>
                        ) : null}
                        <div className="min-w-0">
                          <p className="font-medium text-foreground">{result.title}</p>
                          <p className="text-sm text-muted-foreground">
                            {[result.author, result.publisher, result.publishDate]
                              .filter(Boolean)
                              .join(" · ")}
                          </p>
                          {result.description ? (
                            <p className="mt-2 line-clamp-4 text-sm text-muted-foreground">
                              {result.description}
                            </p>
                          ) : null}
                        </div>
                      </div>
                      <div className="flex shrink-0 gap-2">
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => applyBookSearchResult(result)}
                        >
                          Prefill
                        </Button>
                        <Button
                          type="button"
                          size="sm"
                          onClick={() => createBookFromSearch(result)}
                        >
                          Add book
                        </Button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : null}
          </div>
          <DialogFooter showCloseButton />
        </DialogContent>
      </Dialog>
      <Dialog open={isBirdDialogOpen} onOpenChange={setIsBirdDialogOpen}>
        <DialogContent className="flex max-h-[85vh] flex-col overflow-hidden sm:max-w-3xl">
          <DialogHeader>
            <DialogTitle>Add bird by search</DialogTitle>
            <DialogDescription>
              Search a bird, preview its image and summary, then prefill or create the entry.
            </DialogDescription>
          </DialogHeader>
          <div className="min-h-0 flex-1 space-y-4 overflow-y-auto pr-1">
            <div className="flex gap-2">
              <Input
                value={birdQuery}
                onChange={(event) => setBirdQuery(event.target.value)}
                placeholder="Search by bird name"
                onKeyDown={(event) => {
                  if (event.key === "Enter") {
                    event.preventDefault();
                    handleBirdSearch();
                  }
                }}
              />
              <Button
                type="button"
                variant="outline"
                onClick={handleBirdSearch}
                disabled={isBirdSearchPending}
              >
                <Search className="size-4" />
                Search
              </Button>
            </div>
            {birdSearchError ? (
              <p className="text-sm text-destructive">{birdSearchError}</p>
            ) : null}
            {isBirdSearchPending ? (
              <p className="text-sm text-muted-foreground">Searching birds...</p>
            ) : null}
            {birdResults.length > 0 ? (
              <div className="space-y-2">
                {birdResults.map((result) => (
                  <div
                    key={result.id}
                    className="rounded-xl border border-border/70 bg-background/90 p-4"
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex min-w-0 gap-4">
                        {result.imageUrl ? (
                          <div className="relative h-28 w-28 overflow-hidden rounded-lg border border-border/70">
                            <Image
                              src={result.imageUrl}
                              alt={result.name}
                              fill
                              className="object-cover"
                              sizes="112px"
                            />
                          </div>
                        ) : null}
                        <div className="min-w-0">
                          <p className="font-medium text-foreground">{result.name}</p>
                          {result.scientificName ? (
                            <p className="text-sm italic text-muted-foreground">
                              {result.scientificName}
                            </p>
                          ) : null}
                          {result.description ? (
                            <p className="mt-1 text-sm text-muted-foreground">
                              {result.description}
                            </p>
                          ) : null}
                          {result.summary ? (
                            <p className="mt-2 line-clamp-4 text-sm text-muted-foreground">
                              {result.summary}
                            </p>
                          ) : null}
                        </div>
                      </div>
                      <div className="flex shrink-0 gap-2">
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => applyBirdSearchResult(result)}
                        >
                          Prefill
                        </Button>
                        <Button
                          type="button"
                          size="sm"
                          onClick={() => createBirdFromSearch(result)}
                        >
                          Add bird
                        </Button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : birdQuery.trim() && !isBirdSearchPending && !birdSearchError ? (
              <div className="rounded-xl border border-border/70 bg-muted/20 p-4 text-sm text-muted-foreground">
                No bird matches found. Try a more specific common name.
              </div>
            ) : null}
          </div>
          <DialogFooter showCloseButton />
        </DialogContent>
      </Dialog>
      {selectedCollection ? renderCollectionWorkspace(selectedCollection) : null}
    </div>
  );
}
