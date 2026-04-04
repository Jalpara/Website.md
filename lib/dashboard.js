import "server-only";
import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";
import {
  getFirebaseSessionUser,
  getStravaConnectionState,
  SITE_OWNER_EMAIL,
  slugify,
} from "@/lib/content";

const CONTENT_ROOT = path.join(process.cwd(), "content");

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
`,
  },
  {
    key: "art-pixel",
    label: "Pixel Art",
    directory: path.join(CONTENT_ROOT, "art", "pixel-art"),
    route: "/art",
    frontmatterTemplate: `title: Pixel art piece
publishDate:
image:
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
image:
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

function getEntryBySlug(collectionKey, slug) {
  const collection = getCollectionConfig(collectionKey);
  const fileName = fs
    .readdirSync(collection.directory)
    .find(
      (entry) =>
        entry.endsWith(".md") && slugify(entry.replace(/\.md$/, "")) === slug,
    );

  if (!fileName) {
    throw new Error("Entry not found.");
  }

  const fullPath = path.join(collection.directory, fileName);
  const source = fs.readFileSync(fullPath, "utf8");
  const parsed = matter(source);
  const stats = fs.statSync(fullPath);

  return {
    collection,
    slug,
    fileName,
    fullPath,
    body: parsed.content.trim(),
    frontmatterText: toFrontmatterText(parsed.data),
    updatedAt: stats.mtime.toISOString(),
  };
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

export function getDashboardCollections() {
  return COLLECTIONS.map((collection) => {
    const entries = fs.existsSync(collection.directory)
      ? fs
          .readdirSync(collection.directory)
          .filter((file) => file.endsWith(".md"))
          .map((fileName) => getFilePreview(collection.directory, fileName))
          .sort(
            (firstEntry, secondEntry) =>
              new Date(secondEntry.updatedAt).getTime() -
              new Date(firstEntry.updatedAt).getTime(),
          )
      : [];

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

export async function getDashboardOverview() {
  const currentUser = await getFirebaseSessionUser();
  const collections = getDashboardCollections();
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

export function getDashboardEntry(collectionKey, slug) {
  const entry = getEntryBySlug(collectionKey, slug);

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

export async function createDashboardEntry({
  collectionKey,
  fileName,
  frontmatterText,
  body,
}) {
  await requireAdminUser();
  const collection = getCollectionConfig(collectionKey);
  ensureDirectory(collection.directory);

  const safeFileName = sanitizeMarkdownFileName(fileName);
  const fullPath = path.join(collection.directory, safeFileName);

  if (fs.existsSync(fullPath)) {
    throw new Error("A file with that name already exists.");
  }

  const source = matter.stringify(body?.trim() ?? "", parseFrontmatterText(frontmatterText));
  fs.writeFileSync(fullPath, source);

  return getFilePreview(collection.directory, safeFileName);
}

export async function updateDashboardEntry({
  collectionKey,
  slug,
  fileName,
  frontmatterText,
  body,
}) {
  await requireAdminUser();
  const existing = getEntryBySlug(collectionKey, slug);
  const safeFileName = sanitizeMarkdownFileName(fileName || existing.fileName);
  const nextPath = path.join(existing.collection.directory, safeFileName);
  const source = matter.stringify(body?.trim() ?? "", parseFrontmatterText(frontmatterText));

  if (safeFileName !== existing.fileName && fs.existsSync(nextPath)) {
    throw new Error("Another file already uses that name.");
  }

  if (safeFileName !== existing.fileName) {
    fs.renameSync(existing.fullPath, nextPath);
  }

  fs.writeFileSync(nextPath, source);

  return getFilePreview(existing.collection.directory, safeFileName);
}

export async function deleteDashboardEntry({ collectionKey, slug }) {
  await requireAdminUser();
  const existing = getEntryBySlug(collectionKey, slug);
  fs.unlinkSync(existing.fullPath);

  return { ok: true };
}
