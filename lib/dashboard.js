import "server-only";
import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";
import {
  getFirebaseAdminDatabaseId,
  getFirebaseAdminDb,
  hasFirebaseAdminConfig,
} from "@/lib/firebase-admin";
import {
  searchBirdPreviewCandidates,
  getFirebaseSessionUser,
  getStravaConnectionState,
  SITE_OWNER_EMAIL,
  slugify,
} from "@/lib/content";
import { GoogleAuth } from "google-auth-library";

const CONTENT_ROOT = path.join(process.cwd(), "content");
const GOOGLE_BOOKS_API_URL = "https://www.googleapis.com/books/v1/volumes";
const GOOGLE_ANALYTICS_DATA_API_URL = "https://analyticsdata.googleapis.com/v1beta";
const WIKIPEDIA_API_URL = "https://en.wikipedia.org";
const MACAULAY_API_URL = "https://search.macaulaylibrary.org";
const DASHBOARD_CONTENT_COLLECTION = "dashboardContent";

const COLLECTIONS = [
  {
    key: "books",
    label: "Books",
    directory: path.join(CONTENT_ROOT, "books"),
    route: "/books",
    frontmatterTemplate: `title: Untitled book
author:
authors: []
category:
categories: []
publishDate:
description:
`,
  },
  {
    key: "writings",
    label: "Writings",
    directory: path.join(CONTENT_ROOT, "writings"),
    route: "/writing",
    frontmatterTemplate: `title: Untitled writing
publishDate:
status: Draft
series:
tags: []
excerpt:
`,
  },
  {
    key: "fitness",
    label: "Fitness",
    directory: path.join(CONTENT_ROOT, "fitness"),
    route: "/fitness",
    frontmatterTemplate: `title: Workout
activityDate:
type:
durationMinutes:
distanceKm:
calories:
description:
`,
  },
  {
    key: "academia",
    label: "Academia",
    directory: path.join(CONTENT_ROOT, "academia"),
    route: "/academia",
    frontmatterTemplate: `title: Course
institution:
status:
category:
url:
description:
`,
  },
  {
    key: "people",
    label: "Interesting People",
    directory: path.join(CONTENT_ROOT, "interesting-people"),
    route: "/people",
    frontmatterTemplate: `name: Person Name
role:
company:
url:
description:
tags: []
`,
  },
  {
    key: "open-startups",
    label: "Open Startups",
    directory: path.join(CONTENT_ROOT, "open-startups"),
    route: "/open-startups",
    frontmatterTemplate: `title: Startup
url:
description:
tags: []
`,
  },
  {
    key: "company-handbooks",
    label: "Company Handbooks",
    directory: path.join(CONTENT_ROOT, "company-handbooks"),
    route: "/company-handbooks",
    frontmatterTemplate: `title: Handbook
url:
company:
description:
tags: []
`,
  },
  {
    key: "birds",
    label: "Birds",
    directory: path.join(CONTENT_ROOT, "birds"),
    route: "/birds",
    frontmatterTemplate: `name: Bird name
scientificName:
location:
date:
description:
image-url:
`,
  },
  {
    key: "art-pixel",
    label: "Pixel Art",
    directory: path.join(CONTENT_ROOT, "art", "pixel-art"),
    route: "/art",
    frontmatterTemplate: `title: Pixel art piece
publishDate:
image-url:
description:
`,
  },
  {
    key: "art-sketches",
    label: "Sketches",
    directory: path.join(CONTENT_ROOT, "art", "sketches"),
    route: "/art",
    frontmatterTemplate: `title: Sketch
publishDate:
image-url:
description:
`,
  },
  {
    key: "rubiks-practice",
    label: "Rubik's Practice",
    directory: path.join(CONTENT_ROOT, "rubiks", "Practice"),
    route: "/rubiks",
    frontmatterTemplate: `Date:
Time( Mins ):
Base: "[[Rubiks_Practice.base]]"
`,
  },
  {
    key: "rubiks-competition",
    label: "Rubik's Competition",
    directory: path.join(CONTENT_ROOT, "rubiks", "Competition"),
    route: "/rubiks",
    frontmatterTemplate: `Player:
Time( Mins ):
Photo:
Date:
`,
  },
  {
    key: "rubiks-guide",
    label: "Rubik's Guide",
    directory: path.join(CONTENT_ROOT, "rubiks", "Beginner's Guide"),
    route: "/rubiks",
    frontmatterTemplate: `title: Step title
order:
`,
  },
  {
    key: "piano",
    label: "Piano",
    directory: path.join(CONTENT_ROOT, "instruments", "piano"),
    route: "/instruments",
    frontmatterTemplate: `title: Song title
composer:
level:
embedUrl:
description:
`,
  },
  {
    key: "flute",
    label: "Flute",
    directory: path.join(CONTENT_ROOT, "instruments", "flute"),
    route: "/instruments",
    frontmatterTemplate: `title: Song title
composer:
level:
embedUrl:
description:
`,
  },
  {
    key: "drums",
    label: "Drums",
    directory: path.join(CONTENT_ROOT, "instruments", "drums"),
    route: "/instruments",
    frontmatterTemplate: `title: Song title
composer:
level:
embedUrl:
description:
`,
  },
];

function getCollectionConfig(collectionKey) {
  const collection = COLLECTIONS.find((entry) => entry.key === collectionKey);

  if (!collection) {
    throw new Error(`Unknown collection: ${collectionKey}`);
  }

  return collection;
}

function getBaseName(fileName) {
  return fileName.replace(/\.md$/, "");
}

function getRemoteDashboardDocId(collectionKey, baseSlug) {
  return `${collectionKey}--${baseSlug}`;
}

function getRemoteDashboardCollection() {
  if (!hasFirebaseAdminConfig()) {
    return null;
  }

  return getFirebaseAdminDb().collection(DASHBOARD_CONTENT_COLLECTION);
}

function isFirestoreNotFoundError(error) {
  return (
    error instanceof Error &&
    (error.code === 5 ||
      error.message.includes("5 NOT_FOUND") ||
      error.message.includes("NOT_FOUND"))
  );
}

function getFirestoreUnavailableMessage() {
  const projectId = process.env.FIREBASE_PROJECT_ID?.trim() || "the configured Firebase project";
  const databaseId = getFirebaseAdminDatabaseId();

  return databaseId
    ? `Firestore database "${databaseId}" was not found in ${projectId}. Verify FIREBASE_DATABASE_ID and make sure that database exists before using dashboard content on Vercel.`
    : `Firestore is not available for ${projectId}. Create a Firestore database for that Firebase project, or set FIREBASE_DATABASE_ID if your content lives in a named Firestore database.`;
}

function normalizeDashboardSource({
  fileName,
  frontmatterText,
  body,
  updatedAt,
}) {
  const safeFileName = sanitizeMarkdownFileName(fileName);
  const normalizedFrontmatter = toFrontmatterText(parseFrontmatterText(frontmatterText));

  return {
    fileName: safeFileName,
    slug: slugify(getBaseName(safeFileName)),
    frontmatterText: normalizedFrontmatter,
    body: body?.trim() ?? "",
    updatedAt: updatedAt ?? new Date().toISOString(),
  };
}

function getPreviewFromSource({ fileName, frontmatterText, body, updatedAt }) {
  const parsedData = parseFrontmatterText(frontmatterText);
  const baseName = getBaseName(fileName);
  const title =
    parsedData.title ??
    parsedData.name ??
    parsedData.Player ??
    parsedData.Date ??
    baseName;

  return {
    slug: slugify(baseName),
    fileName,
    title,
    updatedAt,
    summary:
      parsedData.description ??
      parsedData.excerpt ??
      body.trim().slice(0, 140),
  };
}

function mapRemoteDashboardDoc(snapshot) {
  const data = snapshot.data() ?? {};

  return {
    id: snapshot.id,
    collectionKey: data.collectionKey ?? "",
    baseSlug: data.baseSlug ?? data.slug ?? "",
    slug: data.slug ?? data.baseSlug ?? "",
    fileName: data.fileName ?? "",
    frontmatterText: data.frontmatterText ?? "",
    body: data.body ?? "",
    deleted: Boolean(data.deleted),
    updatedAt:
      typeof data.updatedAt === "string"
        ? data.updatedAt
        : new Date().toISOString(),
  };
}

async function getRemoteDashboardEntries(collectionKey = null) {
  const collection = getRemoteDashboardCollection();

  if (!collection) {
    return [];
  }

  try {
    const snapshot = collectionKey
      ? await collection.where("collectionKey", "==", collectionKey).get()
      : await collection.get();

    return snapshot.docs.map(mapRemoteDashboardDoc);
  } catch {
    return [];
  }
}

function mergeDashboardEntries(collectionConfig, remoteEntries = []) {
  const mergedEntries = new Map(
    (fs.existsSync(collectionConfig.directory)
      ? fs
          .readdirSync(collectionConfig.directory)
          .filter((file) => file.endsWith(".md"))
          .map((fileName) => getFilePreview(collectionConfig.directory, fileName))
      : []
    ).map((entry) => [entry.slug, entry]),
  );

  for (const remoteEntry of remoteEntries) {
    if (remoteEntry.baseSlug) {
      mergedEntries.delete(remoteEntry.baseSlug);
    }

    if (remoteEntry.slug) {
      mergedEntries.delete(remoteEntry.slug);
    }

    if (!remoteEntry.deleted) {
      const normalized = normalizeDashboardSource(remoteEntry);
      mergedEntries.set(
        normalized.slug,
        getPreviewFromSource({
          fileName: normalized.fileName,
          frontmatterText: normalized.frontmatterText,
          body: normalized.body,
          updatedAt: normalized.updatedAt,
        }),
      );
    }
  }

  return Array.from(mergedEntries.values()).sort(
    (firstEntry, secondEntry) =>
      new Date(secondEntry.updatedAt).getTime() -
      new Date(firstEntry.updatedAt).getTime(),
  );
}

function getLocalEntryBySlug(collectionKey, slug) {
  const collection = getCollectionConfig(collectionKey);
  const fileName = fs.existsSync(collection.directory)
    ? fs
        .readdirSync(collection.directory)
        .find(
          (entry) =>
            entry.endsWith(".md") && slugify(entry.replace(/\.md$/, "")) === slug,
        )
    : null;

  if (!fileName) {
    return null;
  }

  const fullPath = path.join(collection.directory, fileName);
  const source = fs.readFileSync(fullPath, "utf8");
  const parsed = matter(source);
  const stats = fs.statSync(fullPath);

  return {
    collection,
    slug,
    baseSlug: slug,
    fileName,
    fullPath,
    body: parsed.content.trim(),
    frontmatterText: toFrontmatterText(parsed.data),
    updatedAt: stats.mtime.toISOString(),
    storage: "filesystem",
  };
}

async function getRemoteEntryState(collectionKey, slug) {
  const remoteEntries = await getRemoteDashboardEntries(collectionKey);
  const directMatch = remoteEntries.find((entry) => entry.slug === slug);

  if (directMatch) {
    return {
      kind: directMatch.deleted ? "blocked" : "entry",
      entry: directMatch,
    };
  }

  const hiddenMatch = remoteEntries.find(
    (entry) => entry.baseSlug === slug && (entry.deleted || entry.slug !== slug),
  );

  if (hiddenMatch) {
    return {
      kind: "blocked",
      entry: hiddenMatch,
    };
  }

  return {
    kind: "missing",
    entry: null,
  };
}

async function getDashboardEntryRecord(collectionKey, slug) {
  const collection = getCollectionConfig(collectionKey);
  const remoteState = await getRemoteEntryState(collectionKey, slug);

  if (remoteState.kind === "entry" && remoteState.entry) {
    const normalized = normalizeDashboardSource(remoteState.entry);

    return {
      collection,
      slug: normalized.slug,
      baseSlug: remoteState.entry.baseSlug || normalized.slug,
      fileName: normalized.fileName,
      body: normalized.body,
      frontmatterText: normalized.frontmatterText,
      updatedAt: normalized.updatedAt,
      storage: "firestore",
      docId: remoteState.entry.id,
    };
  }

  if (remoteState.kind === "blocked") {
    throw new Error("Entry not found.");
  }

  const localEntry = getLocalEntryBySlug(collectionKey, slug);

  if (!localEntry) {
    throw new Error("Entry not found.");
  }

  return localEntry;
}

async function getMergedCollectionEntries(collectionKey) {
  const collection = getCollectionConfig(collectionKey);
  const remoteEntries = await getRemoteDashboardEntries(collectionKey);

  return mergeDashboardEntries(collection, remoteEntries);
}

async function writeRemoteDashboardEntry({
  collectionKey,
  baseSlug,
  fileName,
  frontmatterText,
  body,
  deleted = false,
}) {
  const collection = getRemoteDashboardCollection();

  if (!collection) {
    throw new Error(
      "The deployment filesystem is read-only and Firebase Admin is not configured for dashboard content.",
    );
  }

  const normalized = normalizeDashboardSource({
    fileName,
    frontmatterText,
    body,
    updatedAt: new Date().toISOString(),
  });

  const docId = getRemoteDashboardDocId(collectionKey, baseSlug);

  await collection.doc(docId).set({
    collectionKey,
    baseSlug,
    slug: normalized.slug,
    fileName: normalized.fileName,
    frontmatterText: normalized.frontmatterText,
    body: normalized.body,
    deleted,
    updatedAt: normalized.updatedAt,
  });

  return {
    docId,
    ...normalized,
    baseSlug,
    deleted,
  };
}

function isReadOnlyFilesystemError(error) {
  return (
    error instanceof Error &&
    (error.message.includes("read-only file system") ||
      error.message.includes("EROFS") ||
      error.code === "EROFS")
  );
}

function ensureDirectory(directory) {
  if (!fs.existsSync(directory)) {
    fs.mkdirSync(directory, { recursive: true });
  }
}

function sanitizeMarkdownFileName(value) {
  const cleaned = (value || "")
    .trim()
    .replace(/[\\/:"*?<>|]+/g, "-")
    .replace(/\s+/g, " ");

  if (!cleaned) {
    throw new Error("A file name is required.");
  }

  return cleaned.endsWith(".md") ? cleaned : `${cleaned}.md`;
}

function toArray(value) {
  if (Array.isArray(value)) {
    return value.filter(Boolean);
  }

  if (typeof value === "string" && value.trim()) {
    return [value.trim()];
  }

  return [];
}

function toFrontmatterTextValue(value) {
  if (Array.isArray(value)) {
    return value.length > 0 ? `[${value.map((item) => JSON.stringify(item)).join(", ")}]` : "[]";
  }

  if (value === null || value === undefined) {
    return "";
  }

  return String(value);
}

function buildBookFrontmatter(book) {
  return [
    `title: ${toFrontmatterTextValue(book.title)}`,
    `subtitle: ${toFrontmatterTextValue(book.subtitle)}`,
    `author: ${toFrontmatterTextValue(book.author)}`,
    `authors: ${toFrontmatterTextValue(book.authors)}`,
    `category: ${toFrontmatterTextValue(book.category)}`,
    `categories: ${toFrontmatterTextValue(book.categories)}`,
    `publisher: ${toFrontmatterTextValue(book.publisher)}`,
    `publishDate: ${toFrontmatterTextValue(book.publishDate)}`,
    `totalPage: ${toFrontmatterTextValue(book.totalPage)}`,
    `coverUrl: ${toFrontmatterTextValue(book.coverUrl)}`,
    `coverSmallUrl: ${toFrontmatterTextValue(book.coverSmallUrl)}`,
    `description: ${toFrontmatterTextValue(book.description)}`,
    `isbn10: ${toFrontmatterTextValue(book.isbn10)}`,
    `isbn13: ${toFrontmatterTextValue(book.isbn13)}`,
    `link: ${toFrontmatterTextValue(book.link)}`,
    `previewLink: ${toFrontmatterTextValue(book.previewLink)}`,
  ].join("\n");
}

function mapGoogleBookToDashboardResult(item) {
  const info = item?.volumeInfo ?? {};
  const identifiers = Array.isArray(info.industryIdentifiers)
    ? info.industryIdentifiers
    : [];
  const authors = toArray(info.authors);
  const categories = toArray(info.categories);
  const isbn10 =
    identifiers.find((entry) => entry?.type === "ISBN_10")?.identifier ?? "";
  const isbn13 =
    identifiers.find((entry) => entry?.type === "ISBN_13")?.identifier ?? "";
  const title = info.title?.trim() || "Untitled book";
  const author = authors[0] ?? "Unknown author";
  const coverSmallUrl = info.imageLinks?.smallThumbnail ?? "";
  const coverUrl = info.imageLinks?.thumbnail ?? coverSmallUrl;
  const book = {
    id: item?.id ?? slugify(`${title}-${author}`),
    title,
    subtitle: info.subtitle?.trim() ?? "",
    author,
    authors,
    category: categories[0] ?? "",
    categories,
    publisher: info.publisher?.trim() ?? "",
    publishDate: info.publishedDate?.trim() ?? "",
    totalPage: info.pageCount ?? "",
    coverUrl,
    coverSmallUrl,
    description: info.description?.replace(/\s+/g, " ").trim() ?? "",
    isbn10,
    isbn13,
    link: info.infoLink ?? "",
    previewLink: info.previewLink ?? "",
  };

  return {
    ...book,
    fileName: `${title} - ${author}.md`,
    body: "",
    frontmatterText: buildBookFrontmatter(book),
  };
}

function buildBirdFrontmatter(preview) {
  return [
    `name: ${toFrontmatterTextValue(preview.name)}`,
    `scientificName: ${toFrontmatterTextValue(preview.scientificName)}`,
    "location: ",
    "date: ",
    `description: ${toFrontmatterTextValue(preview.description)}`,
    `image-url: ${toFrontmatterTextValue(preview.imageUrl)}`,
  ].join("\n");
}

function getFilePreview(directory, fileName) {
  const fullPath = path.join(directory, fileName);
  const source = fs.readFileSync(fullPath, "utf8");
  const parsed = matter(source);
  const baseName = fileName.replace(/\.md$/, "");
  const stats = fs.statSync(fullPath);
  const title =
    parsed.data.title ??
    parsed.data.name ??
    parsed.data.Player ??
    parsed.data.Date ??
    baseName;

  return {
    slug: slugify(baseName),
    fileName,
    title,
    updatedAt: stats.mtime.toISOString(),
    summary:
      parsed.data.description ??
      parsed.data.excerpt ??
      parsed.content.trim().slice(0, 140),
  };
}

function toFrontmatterText(data) {
  const formatted = matter.stringify("", data).trim();

  return formatted.replace(/^---\n/, "").replace(/\n---$/, "").trim();
}

function parseFrontmatterText(frontmatterText) {
  const normalized = (frontmatterText || "").trim();

  if (!normalized) {
    return {};
  }

  return matter(`---\n${normalized}\n---\n`).data;
}

async function requireAdminUser() {
  const currentUser = await getFirebaseSessionUser();

  if (!currentUser?.isAdmin) {
    throw new Error("Admin access required.");
  }

  return currentUser;
}

export async function requireDashboardAdmin() {
  return requireAdminUser();
}

export async function getDashboardCollections() {
  const remoteEntries = await getRemoteDashboardEntries();
  const entriesByCollection = remoteEntries.reduce((grouped, entry) => {
    const current = grouped.get(entry.collectionKey) ?? [];
    current.push(entry);
    grouped.set(entry.collectionKey, current);
    return grouped;
  }, new Map());

  return COLLECTIONS.map((collection) => {
    const entries = mergeDashboardEntries(
      collection,
      entriesByCollection.get(collection.key) ?? [],
    );

    return {
      key: collection.key,
      label: collection.label,
      route: collection.route,
      frontmatterTemplate: collection.frontmatterTemplate.trim(),
      count: entries.length,
      entries,
    };
  });
}

export function getDashboardCollectionByKey(collectionKey) {
  const collection = COLLECTIONS.find((entry) => entry.key === collectionKey);

  if (!collection) {
    return null;
  }

  return {
    key: collection.key,
    label: collection.label,
    route: collection.route,
    frontmatterTemplate: collection.frontmatterTemplate.trim(),
  };
}

export async function searchDashboardBooks(query) {
  const normalizedQuery = query?.trim();

  if (!normalizedQuery) {
    return [];
  }

  const searchUrl = new URL(GOOGLE_BOOKS_API_URL);
  searchUrl.searchParams.set("q", normalizedQuery);
  searchUrl.searchParams.set("printType", "books");
  searchUrl.searchParams.set("maxResults", "10");

  if (process.env.GOOGLE_BOOKS_API_KEY) {
    searchUrl.searchParams.set("key", process.env.GOOGLE_BOOKS_API_KEY);
  }

  const response = await fetch(searchUrl, {
    cache: "no-store",
  });

  if (!response.ok) {
    throw new Error(`Book search failed with status ${response.status}.`);
  }

  const payload = await response.json();
  const items = Array.isArray(payload?.items) ? payload.items : [];

  return items.map(mapGoogleBookToDashboardResult);
}

export async function searchDashboardBirds(query) {
  const normalizedQuery = query?.trim();

  if (!normalizedQuery) {
    return [];
  }

  const previews = await searchBirdPreviewCandidates(normalizedQuery);

  return previews.map((preview) => ({
    id: slugify(preview.name),
    name: preview.name,
    title: preview.name,
    scientificName: preview.scientificName,
    description: preview.description,
    summary: preview.summary,
    imageUrl: preview.imageUrl,
    wikipediaUrl: preview.wikipediaUrl,
    fileName: `${preview.name}.md`,
    frontmatterText: buildBirdFrontmatter(preview),
    body: preview.content || "",
  }));
}

export async function getDashboardAnalyticsOverview() {
  const propertyId = process.env.GOOGLE_ANALYTICS_PROPERTY_ID?.trim();
  const clientEmail = process.env.FIREBASE_CLIENT_EMAIL?.trim();
  const privateKey = process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, "\n");

  if (!propertyId || !clientEmail || !privateKey) {
    return {
      available: false,
      reason: "Missing GOOGLE_ANALYTICS_PROPERTY_ID or service-account credentials.",
      series: [],
      totals: null,
    };
  }

  const auth = new GoogleAuth({
    credentials: {
      client_email: clientEmail,
      private_key: privateKey,
    },
    scopes: ["https://www.googleapis.com/auth/analytics.readonly"],
  });

  const client = await auth.getClient();
  const accessTokenResponse = await client.getAccessToken();
  const accessToken = accessTokenResponse.token;

  if (!accessToken) {
    return {
      available: false,
      reason: "Failed to obtain a Google Analytics access token.",
      series: [],
      totals: null,
    };
  }

  const response = await fetch(
    `${GOOGLE_ANALYTICS_DATA_API_URL}/properties/${propertyId}:runReport`,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${accessToken}`,
        "content-type": "application/json",
      },
      body: JSON.stringify({
        dateRanges: [{ startDate: "30daysAgo", endDate: "today" }],
        dimensions: [{ name: "date" }],
        metrics: [{ name: "activeUsers" }, { name: "screenPageViews" }],
        orderBys: [{ dimension: { dimensionName: "date" } }],
      }),
      cache: "no-store",
    },
  );

  if (!response.ok) {
    const reason =
      response.status === 403
        ? `Analytics access denied. Add ${clientEmail} as a Viewer or Analyst on GA4 property ${propertyId}.`
        : `Analytics Data API responded with ${response.status}.`;

    return {
      available: false,
      reason,
      series: [],
      totals: null,
    };
  }

  const payload = await response.json();
  const rows = Array.isArray(payload?.rows) ? payload.rows : [];
  const series = rows.map((row) => {
    const rawDate = row.dimensionValues?.[0]?.value ?? "";
    const label = rawDate
      ? `${rawDate.slice(4, 6)}/${rawDate.slice(6, 8)}`
      : "";

    return {
      date: rawDate,
      label,
      activeUsers: Number(row.metricValues?.[0]?.value ?? 0),
      pageViews: Number(row.metricValues?.[1]?.value ?? 0),
    };
  });

  return {
    available: true,
    reason: "",
    series,
    totals: {
      activeUsers: series.reduce((total, day) => total + day.activeUsers, 0),
      pageViews: series.reduce((total, day) => total + day.pageViews, 0),
    },
  };
}

export async function getDashboardOverview() {
  const currentUser = await getFirebaseSessionUser();
  const collections = await getDashboardCollections();
  const strava = await getStravaConnectionState();

  return {
    currentUser,
    collections,
    strava,
    ownerEmail: SITE_OWNER_EMAIL,
    totalEntries: collections.reduce(
      (total, collection) => total + collection.count,
      0,
    ),
  };
}

function hasFirebaseClientConfig() {
  return Boolean(
    process.env.NEXT_PUBLIC_FIREBASE_API_KEY &&
      process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN &&
      process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID &&
      process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET &&
      process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID &&
      process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
  );
}

async function getDashboardContentStorageStatus() {
  if (!hasFirebaseAdminConfig()) {
    return {
      status: "error",
      summary: "Missing server credentials",
      details:
        "Dashboard content writes need Firebase Admin credentials because Vercel deployments cannot persist markdown files to disk.",
    };
  }

  try {
    await getFirebaseAdminDb().collection(DASHBOARD_CONTENT_COLLECTION).limit(1).get();

    return {
      status: "healthy",
      summary: "Remote content storage available",
      details:
        "Dashboard content can be read and written through Firestore when the deployment filesystem is read-only.",
    };
  } catch (error) {
    if (isFirestoreNotFoundError(error)) {
      return {
        status: "error",
        summary: "Firestore database not found",
        details: getFirestoreUnavailableMessage(),
      };
    }

    return {
      status: "error",
      summary: "Remote content storage unavailable",
      details:
        error instanceof Error ? error.message : "Firestore could not be reached from the dashboard.",
    };
  }
}

export async function getDashboardApiStatus() {
  const currentUser = await getFirebaseSessionUser();
  const strava = await getStravaConnectionState();
  const dashboardContent = await getDashboardContentStorageStatus();

  const services = [
    {
      key: "dashboard-session",
      name: "Dashboard session",
      category: "Auth",
      status: currentUser?.isAdmin
        ? "healthy"
        : currentUser
          ? "warning"
          : "info",
      summary: currentUser?.isAdmin
        ? "Owner session active"
        : currentUser
          ? "Signed in without owner access"
          : "No active owner session",
      details: currentUser?.email ?? "Sign in with Google to use admin tools.",
    },
    {
      key: "firebase-admin",
      name: "Firebase Admin",
      category: "Auth",
      status: process.env.FIREBASE_PROJECT_ID &&
        process.env.FIREBASE_CLIENT_EMAIL &&
        process.env.FIREBASE_PRIVATE_KEY
        ? "healthy"
        : "error",
      summary: process.env.FIREBASE_PROJECT_ID &&
        process.env.FIREBASE_CLIENT_EMAIL &&
        process.env.FIREBASE_PRIVATE_KEY
        ? "Server credentials configured"
        : "Missing server credentials",
      details:
        "Used for secure owner-session verification on dashboard routes and API endpoints.",
    },
    {
      key: "firebase-web",
      name: "Firebase Web Auth",
      category: "Auth",
      status: hasFirebaseClientConfig() ? "healthy" : "warning",
      summary: hasFirebaseClientConfig()
        ? "Browser sign-in configured"
        : "Missing public Firebase web env",
      details: hasFirebaseClientConfig()
        ? "Google sign-in is available from the dashboard."
        : "Dashboard sign-in button will stay disabled until the NEXT_PUBLIC_FIREBASE_* values are set.",
    },
    {
      key: "dashboard-content",
      name: "Dashboard content storage",
      category: "Content",
      status: dashboardContent.status,
      summary: dashboardContent.summary,
      details: dashboardContent.details,
    },
    {
      key: "strava-oauth",
      name: "Strava OAuth",
      category: "Integrations",
      status: strava.canConnect ? "healthy" : "error",
      summary: strava.canConnect
        ? "Client credentials configured"
        : "Missing Strava client env",
      details: strava.canConnect
        ? "OAuth routes can request a Strava connection."
        : "Set STRAVA_CLIENT_ID and STRAVA_CLIENT_SECRET on the server.",
    },
    {
      key: "strava-session",
      name: "Strava Session",
      category: "Integrations",
      status: strava.connected ? "healthy" : "warning",
      summary: strava.connected ? "Connected" : "Not connected",
      details: strava.connected
        ? `${strava.athleteName || "Athlete"} is currently linked.`
        : "Fitness pages will stay in the disconnected state until the owner reconnects Strava.",
    },
    {
      key: "content-root",
      name: "Content Filesystem",
      category: "Content",
      status: fs.existsSync(CONTENT_ROOT) ? "healthy" : "error",
      summary: fs.existsSync(CONTENT_ROOT)
        ? "Markdown content directory found"
        : "Content directory missing",
      details: CONTENT_ROOT,
    },
    {
      key: "app-url",
      name: "App URL",
      category: "Runtime",
      status: process.env.APP_URL ? "healthy" : "warning",
      summary: process.env.APP_URL
        ? "Server base URL configured"
        : "APP_URL not set",
      details: process.env.APP_URL || "The app will fall back to request-origin detection.",
    },
    {
      key: "wikipedia",
      name: "Wikipedia",
      category: "External API",
      status: "healthy",
      summary: "Static endpoint configured",
      details: WIKIPEDIA_API_URL,
    },
    {
      key: "macaulay",
      name: "Macaulay Library",
      category: "External API",
      status: "healthy",
      summary: "Static endpoint configured",
      details: MACAULAY_API_URL,
    },
  ];

  return {
    currentUser,
    ownerEmail: SITE_OWNER_EMAIL,
    services,
    healthyCount: services.filter((service) => service.status === "healthy").length,
    issueCount: services.filter((service) => service.status !== "healthy").length,
  };
}

export async function getDashboardEntry(collectionKey, slug) {
  const entry = await getDashboardEntryRecord(collectionKey, slug);

  return {
    collection: {
      key: entry.collection.key,
      label: entry.collection.label,
      route: entry.collection.route,
      frontmatterTemplate: entry.collection.frontmatterTemplate.trim(),
    },
    slug: entry.slug,
    fileName: entry.fileName,
    frontmatterText: entry.frontmatterText,
    body: entry.body,
    updatedAt: entry.updatedAt,
  };
}

async function assertDashboardEntryAvailable(collectionKey, nextFileName, excludedSlugs = []) {
  const nextSlug = slugify(getBaseName(nextFileName));
  const existingEntries = await getMergedCollectionEntries(collectionKey);
  const excludedSlugSet = new Set(excludedSlugs.filter(Boolean));
  const conflict = existingEntries.find(
    (entry) =>
      (entry.slug === nextSlug || entry.fileName === nextFileName) &&
      !excludedSlugSet.has(entry.slug),
  );

  if (conflict) {
    throw new Error(
      conflict.slug === nextSlug
        ? "Another entry already uses that slug."
        : "A file with that name already exists.",
    );
  }
}

export async function createDashboardEntry({
  collectionKey,
  fileName,
  frontmatterText,
  body,
}) {
  await requireAdminUser();
  const collection = getCollectionConfig(collectionKey);
  const safeFileName = sanitizeMarkdownFileName(fileName);
  await assertDashboardEntryAvailable(collectionKey, safeFileName);

  const source = matter.stringify(body?.trim() ?? "", parseFrontmatterText(frontmatterText));

  try {
    ensureDirectory(collection.directory);

    const fullPath = path.join(collection.directory, safeFileName);

    if (fs.existsSync(fullPath)) {
      throw new Error("A file with that name already exists.");
    }

    fs.writeFileSync(fullPath, source);
    return getFilePreview(collection.directory, safeFileName);
  } catch (error) {
    if (!isReadOnlyFilesystemError(error)) {
      throw error;
    }

    const baseSlug = slugify(getBaseName(safeFileName));
    let remoteEntry;

    try {
      remoteEntry = await writeRemoteDashboardEntry({
        collectionKey,
        baseSlug,
        fileName: safeFileName,
        frontmatterText,
        body,
      });
    } catch (remoteError) {
      if (isFirestoreNotFoundError(remoteError)) {
        throw new Error(getFirestoreUnavailableMessage());
      }

      throw remoteError;
    }

    return getPreviewFromSource(remoteEntry);
  }
}

export async function updateDashboardEntry({
  collectionKey,
  slug,
  fileName,
  frontmatterText,
  body,
}) {
  await requireAdminUser();
  const existing = await getDashboardEntryRecord(collectionKey, slug);
  const safeFileName = sanitizeMarkdownFileName(fileName || existing.fileName);
  const source = matter.stringify(body?.trim() ?? "", parseFrontmatterText(frontmatterText));
  await assertDashboardEntryAvailable(collectionKey, safeFileName, [
    existing.baseSlug,
    existing.slug,
  ]);

  if (existing.storage === "filesystem") {
    try {
      const nextPath = path.join(existing.collection.directory, safeFileName);

      if (safeFileName !== existing.fileName && fs.existsSync(nextPath)) {
        throw new Error("Another file already uses that name.");
      }

      if (safeFileName !== existing.fileName) {
        fs.renameSync(existing.fullPath, nextPath);
      }

      fs.writeFileSync(nextPath, source);

      return getFilePreview(existing.collection.directory, safeFileName);
    } catch (error) {
      if (!isReadOnlyFilesystemError(error)) {
        throw error;
      }
    }
  }

  let remoteEntry;

  try {
    remoteEntry = await writeRemoteDashboardEntry({
      collectionKey,
      baseSlug: existing.baseSlug,
      fileName: safeFileName,
      frontmatterText,
      body,
    });
  } catch (remoteError) {
    if (isFirestoreNotFoundError(remoteError)) {
      throw new Error(getFirestoreUnavailableMessage());
    }

    throw remoteError;
  }

  return getPreviewFromSource(remoteEntry);
}

export async function deleteDashboardEntry({ collectionKey, slug }) {
  await requireAdminUser();
  const existing = await getDashboardEntryRecord(collectionKey, slug);

  if (existing.storage === "filesystem") {
    try {
      fs.unlinkSync(existing.fullPath);
      return { ok: true };
    } catch (error) {
      if (!isReadOnlyFilesystemError(error)) {
        throw error;
      }
    }
  }

  await writeRemoteDashboardEntry({
    collectionKey,
    baseSlug: existing.baseSlug,
    fileName: existing.fileName,
    frontmatterText: existing.frontmatterText,
    body: existing.body,
    deleted: true,
  });

  return { ok: true };
}
