"use client";

import Link from "next/link";
import { useMemo, useState, useTransition } from "react";
import {
  AlertTriangle,
  FilePlus2,
  RefreshCw,
  Save,
  ShieldCheck,
  Trash2,
} from "lucide-react";
import DashboardAuthPanel from "@/components/DashboardAuthPanel";
import { Badge } from "@/components/ui/badge";
import { buttonVariants, Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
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

export default function DashboardManager({
  currentUser,
  initialCollections,
  initialStrava,
  totalEntries,
}) {
  const [collections, setCollections] = useState(initialCollections);
  const [strava, setStrava] = useState(initialStrava);
  const [selectedCollectionKey, setSelectedCollectionKey] = useState(
    initialCollections[0]?.key ?? "",
  );
  const [draft, setDraft] = useState(() => getEmptyDraft(initialCollections[0]));
  const [activeTab, setActiveTab] = useState("overview");
  const [statusMessage, setStatusMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [isPending, startTransition] = useTransition();

  const selectedCollection = useMemo(
    () =>
      collections.find((collection) => collection.key === selectedCollectionKey) ??
      null,
    [collections, selectedCollectionKey],
  );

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

  function startNewEntry() {
    if (!selectedCollection) {
      return;
    }

    setDraft(getEmptyDraft(selectedCollection));
    setErrorMessage("");
    setStatusMessage("");
  }

  async function refreshCollections() {
    const response = await fetch("/api/dashboard/content", { cache: "no-store" });
    const payload = await response.json();

    if (!response.ok) {
      setErrorMessage(payload?.error || "Failed to refresh collections.");
      return;
    }

    setCollections(payload.collections);
    setStrava(payload.strava);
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

    await refreshCollections();
    await loadEntry(selectedCollection.key, payload.entry.slug);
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

    await refreshCollections();
    setDraft(getEmptyDraft(selectedCollection));
    setStatusMessage("Entry deleted.");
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
          <Card className="border-amber-200 bg-amber-50">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-amber-900">
                <AlertTriangle className="size-4" />
                Access denied
              </CardTitle>
              <CardDescription className="text-amber-800">
                This dashboard is locked to the site owner.
              </CardDescription>
            </CardHeader>
          </Card>
        ) : null}
      </div>
    );
  }

  return (
    <div className="mx-auto flex w-full max-w-[1600px] flex-1 flex-col gap-6 px-4 py-10 md:px-6">
      <div className="grid gap-4 lg:grid-cols-4">
        <Card className="border-border/70 bg-background/90">
          <CardHeader>
            <CardDescription>Total markdown entries</CardDescription>
            <CardTitle className="text-3xl">{totalEntries}</CardTitle>
          </CardHeader>
        </Card>
        <Card className="border-border/70 bg-background/90">
          <CardHeader>
            <CardDescription>Collections</CardDescription>
            <CardTitle className="text-3xl">{collections.length}</CardTitle>
          </CardHeader>
        </Card>
        <Card className="border-border/70 bg-background/90">
          <CardHeader>
            <CardDescription>Strava source</CardDescription>
            <CardTitle className="text-3xl">
              {strava.connected ? "Connected" : "Manual"}
            </CardTitle>
          </CardHeader>
        </Card>
        <Card className="border-border/70 bg-background/90">
          <CardHeader>
            <CardDescription>Admin access</CardDescription>
            <CardTitle className="text-base">Owner-only</CardTitle>
          </CardHeader>
        </Card>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
        <TabsList>
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="content">Content</TabsTrigger>
          <TabsTrigger value="strava">Strava</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-4">
          <Card className="border-border/70 bg-background/90">
            <CardHeader>
              <CardTitle>Content map</CardTitle>
              <CardDescription>
                Every editable markdown collection is listed here.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
                {collections.map((collection) => (
                  <div
                    key={collection.key}
                    className="rounded-xl border border-border/70 bg-muted/20 p-4"
                  >
                    <div className="flex items-center justify-between gap-3">
                      <div>
                        <p className="font-medium text-foreground">{collection.label}</p>
                        <p className="text-sm text-muted-foreground">{collection.route}</p>
                      </div>
                      <Badge variant="secondary">{collection.count}</Badge>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          <DashboardAuthPanel currentUser={currentUser} />
        </TabsContent>

        <TabsContent value="content" className="space-y-4">
          <div className="grid gap-4 xl:grid-cols-[360px_minmax(0,1fr)]">
            <Card className="border-border/70 bg-background/90">
              <CardHeader className="gap-3">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <CardTitle>Entries</CardTitle>
                    <CardDescription>
                      Choose a collection and load a markdown file to edit.
                    </CardDescription>
                  </div>
                  <Button variant="outline" size="sm" onClick={refreshCollections}>
                    <RefreshCw className="size-4" />
                    Refresh
                  </Button>
                </div>

                <Select
                  value={selectedCollectionKey}
                  onValueChange={(value) => {
                    setSelectedCollectionKey(value);
                    setDraft(
                      getEmptyDraft(
                        collections.find((collection) => collection.key === value),
                      ),
                    );
                    setStatusMessage("");
                    setErrorMessage("");
                  }}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select a collection" />
                  </SelectTrigger>
                  <SelectContent>
                    {collections.map((collection) => (
                      <SelectItem key={collection.key} value={collection.key}>
                        {collection.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </CardHeader>
              <CardContent className="space-y-4">
                <Button onClick={startNewEntry} className="w-full">
                  <FilePlus2 className="size-4" />
                  New entry
                </Button>

                <div className="rounded-xl border border-border/70">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Title</TableHead>
                        <TableHead>Updated</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {(selectedCollection?.entries ?? []).map((entry) => (
                        <TableRow
                          key={entry.slug}
                          className={cn(
                            "cursor-pointer",
                            !draft.isNew && draft.slug === entry.slug && "bg-muted/50",
                          )}
                          onClick={() => loadEntry(selectedCollection.key, entry.slug)}
                        >
                          <TableCell className="max-w-[180px] whitespace-normal">
                            <p className="font-medium text-foreground">{entry.title}</p>
                            <p className="text-xs text-muted-foreground">
                              {entry.fileName}
                            </p>
                          </TableCell>
                          <TableCell className="text-xs text-muted-foreground">
                            {formatDate(entry.updatedAt)}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </CardContent>
            </Card>

            <Card className="border-border/70 bg-background/90">
              <CardHeader>
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <CardTitle>
                      {draft.isNew ? "Create markdown entry" : `Editing ${draft.fileName}`}
                    </CardTitle>
                    <CardDescription>
                      Generic CRUD editor for frontmatter and markdown body.
                    </CardDescription>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {!draft.isNew ? (
                      <Button variant="outline" onClick={handleDelete}>
                        <Trash2 className="size-4" />
                        Delete
                      </Button>
                    ) : null}
                    <Button onClick={handleSave}>
                      <Save className="size-4" />
                      Save
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                {statusMessage ? (
                  <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-900">
                    {statusMessage}
                  </div>
                ) : null}
                {errorMessage ? (
                  <div className="rounded-xl border border-destructive/20 bg-destructive/10 px-4 py-3 text-sm text-destructive">
                    {errorMessage}
                  </div>
                ) : null}
                <div className="grid gap-4 md:grid-cols-2">
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-foreground">File name</label>
                    <Input
                      value={draft.fileName}
                      onChange={(event) =>
                        setDraft((currentDraft) => ({
                          ...currentDraft,
                          fileName: event.target.value,
                        }))
                      }
                      placeholder="Entry name.md"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-foreground">Collection route</label>
                    <Input value={selectedCollection?.route ?? ""} disabled />
                  </div>
                </div>

                <Separator />

                <div className="space-y-2">
                  <label className="text-sm font-medium text-foreground">Frontmatter</label>
                  <Textarea
                    className="min-h-64 font-mono text-sm"
                    value={draft.frontmatterText}
                    onChange={(event) =>
                      setDraft((currentDraft) => ({
                        ...currentDraft,
                        frontmatterText: event.target.value,
                      }))
                    }
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium text-foreground">Markdown body</label>
                  <Textarea
                    className="min-h-80 font-mono text-sm"
                    value={draft.body}
                    onChange={(event) =>
                      setDraft((currentDraft) => ({
                        ...currentDraft,
                        body: event.target.value,
                      }))
                    }
                  />
                </div>

                <div className="rounded-xl border border-border/70 bg-muted/20 p-4 text-sm text-muted-foreground">
                  {isPending ? "Loading entry..." : "Select an entry from the left or start a new one."}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="strava" className="space-y-4">
          <Card className="border-border/70 bg-background/90">
            <CardHeader>
              <CardTitle>Strava control</CardTitle>
              <CardDescription>
                Fitness pages are read-only. Strava connection now lives only in this dashboard.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex flex-wrap items-center gap-3">
                <Badge variant={strava.connected ? "default" : "secondary"}>
                  {strava.connected ? "Connected" : "Not connected"}
                </Badge>
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <ShieldCheck className="size-4" />
                  Owner-only control
                </div>
              </div>

              {strava.athleteName ? (
                <p className="text-sm text-muted-foreground">
                  Connected athlete: <span className="font-medium text-foreground">{strava.athleteName}</span>
                </p>
              ) : null}

              <div className="flex flex-wrap gap-3">
                <Link
                  href="/api/strava/connect"
                  className={cn(buttonVariants({ variant: "default" }))}
                >
                  Connect Strava
                </Link>
                <Link
                  href="/api/strava/disconnect"
                  className={cn(buttonVariants({ variant: "outline" }))}
                >
                  Disconnect Strava
                </Link>
              </div>

              <p className="text-sm text-muted-foreground">
                The integration validates the signed-in site owner and the allowed Strava athlete before accepting tokens.
              </p>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
