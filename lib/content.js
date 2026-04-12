import "server-only";
import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";
import { cookies } from "next/headers";
import {
  getFirebaseAdminAuth,
  getFirebaseAdminDb,
  hasFirebaseAdminConfig,
} from "@/lib/firebase-admin";
import { remark } from "remark";
import html from "remark-html";

const CONTENT_DIRECTORY = path.join(process.cwd(), "content");
const BOOKS_DIRECTORY = path.join(CONTENT_DIRECTORY, "books");
const WRITINGS_DIRECTORY = path.join(CONTENT_DIRECTORY, "writings");
const ART_DIRECTORY = path.join(CONTENT_DIRECTORY, "art");
const PIXEL_ART_DIRECTORY = path.join(ART_DIRECTORY, "pixel-art");
const SKETCHES_DIRECTORY = path.join(ART_DIRECTORY, "sketches");
const ACADEMIA_DIRECTORY = path.join(CONTENT_DIRECTORY, "academia");
const RUBIKS_DIRECTORY = path.join(CONTENT_DIRECTORY, "rubiks");
const RUBIKS_PRACTICE_DIRECTORY = path.join(RUBIKS_DIRECTORY, "Practice");
const RUBIKS_COMPETITION_DIRECTORY = path.join(RUBIKS_DIRECTORY, "Competition");
const RUBIKS_GUIDE_DIRECTORY = path.join(RUBIKS_DIRECTORY, "Beginner's Guide");
const PEOPLE_DIRECTORY = path.join(CONTENT_DIRECTORY, "interesting-people");
const OPEN_STARTUPS_DIRECTORY = path.join(CONTENT_DIRECTORY, "open-startups");
const COMPANY_HANDBOOKS_DIRECTORY = path.join(
  CONTENT_DIRECTORY,
  "company-handbooks",
);
const BIRDS_DIRECTORY = path.join(CONTENT_DIRECTORY, "birds");
const INSTRUMENTS_DIRECTORY = path.join(CONTENT_DIRECTORY, "instruments");
const MACAULAY_SEARCH_URL = "https://search.macaulaylibrary.org/catalog";
const MACAULAY_ASSET_URL = "https://macaulaylibrary.org/asset";
const MACAULAY_AUDIO_CDN_URL =
  "https://cdn.download.ams.birds.cornell.edu/api/v1/asset";
const WIKIPEDIA_API_URL = "https://en.wikipedia.org/w/api.php";
const WIKIPEDIA_SUMMARY_URL = "https://en.wikipedia.org/api/rest_v1/page/summary";
const WIKIDATA_API_URL = "https://www.wikidata.org/w/api.php";
const STRAVA_OAUTH_URL = "https://www.strava.com/oauth/token";
const STRAVA_API_URL = "https://www.strava.com/api/v3";
const STRAVA_SESSION_FILE = path.join(process.cwd(), ".data", "strava-session.json");
const EXTERNAL_FETCH_TIMEOUT_MS = 12000;
const DEFAULT_PIANO_EMBED_URL = "https://4four.io/embed/piano/2AgEyVgEB";
export const SITE_OWNER_EMAIL = "raoaditya5050@gmail.com";
const DASHBOARD_CONTENT_COLLECTION = "dashboardContent";

function toArray(value) {
  if (Array.isArray(value)) {
    return value.filter(Boolean);
  }

  if (typeof value === "string" && value.trim()) {
    return [value.trim()];
  }

  return [];
}

export function slugify(value) {
  return value
    .toString()
    .trim()
    .toLowerCase()
    .replace(/['"]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function getMarkdownFiles(directory) {
  if (!fs.existsSync(directory)) {
    return [];
  }

  return fs.readdirSync(directory).filter((file) => file.endsWith(".md"));
}

function getMarkdownEntry(directory, fileName) {
  const fullPath = path.join(directory, fileName);
  const fileContents = fs.readFileSync(fullPath, "utf8");
  const { data, content } = matter(fileContents);
  const baseName = fileName.replace(/\.md$/, "");

  return {
    baseName,
    slug: slugify(baseName),
    frontmatter: data,
    rawFileContents: fileContents,
    content: content.trim(),
  };
}

async function getRemoteDashboardEntries(collectionKey) {
  if (!hasFirebaseAdminConfig()) {
    return [];
  }

  try {
    const snapshot = await getFirebaseAdminDb()
      .collection(DASHBOARD_CONTENT_COLLECTION)
      .where("collectionKey", "==", collectionKey)
      .get();

    return snapshot.docs.map((doc) => {
      const data = doc.data() ?? {};

      return {
        collectionKey: data.collectionKey ?? collectionKey,
        baseSlug: data.baseSlug ?? data.slug ?? "",
        slug: data.slug ?? data.baseSlug ?? "",
        fileName: data.fileName ?? "",
        frontmatterText: data.frontmatterText ?? "",
        body: data.body ?? "",
        deleted: Boolean(data.deleted),
      };
    });
  } catch {
    return [];
  }
}

function getRemoteMarkdownEntry(entry) {
  const fileName = entry.fileName || `${entry.slug}.md`;
  const parsed = matter(`---\n${(entry.frontmatterText || "").trim()}\n---\n${entry.body || ""}`);
  const baseName = fileName.replace(/\.md$/, "");

  return {
    baseName,
    slug: entry.slug || slugify(baseName),
    frontmatter: parsed.data,
    rawFileContents: "",
    content: parsed.content.trim(),
  };
}

async function getMergedPeopleEntries() {
  const entries = new Map(
    getMarkdownFiles(PEOPLE_DIRECTORY)
      .map((file) => getMarkdownEntry(PEOPLE_DIRECTORY, file))
      .map((entry) => [entry.slug, entry]),
  );
  const remoteEntries = await getRemoteDashboardEntries("people");

  for (const remoteEntry of remoteEntries) {
    if (remoteEntry.baseSlug) {
      entries.delete(remoteEntry.baseSlug);
    }

    if (remoteEntry.slug) {
      entries.delete(remoteEntry.slug);
    }

    if (!remoteEntry.deleted) {
      const entry = getRemoteMarkdownEntry(remoteEntry);
      entries.set(entry.slug, entry);
    }
  }

  return Array.from(entries.values());
}

function findMarkdownEntryBySlug(directory, slug) {
  const fileName = getMarkdownFiles(directory).find(
    (file) => slugify(file.replace(/\.md$/, "")) === slug,
  );

  if (!fileName) {
    return null;
  }

  return getMarkdownEntry(directory, fileName);
}

function getTitleForSort(item) {
  return item.title || item.name || item.baseName || "";
}

function sortByTitle(items) {
  return [...items].sort((firstItem, secondItem) =>
    getTitleForSort(firstItem).localeCompare(getTitleForSort(secondItem)),
  );
}

function sortByPublishDate(books) {
  return [...books].sort((firstBook, secondBook) => {
    const firstTime = firstBook.publishDate
      ? new Date(firstBook.publishDate).getTime()
      : 0;
    const secondTime = secondBook.publishDate
      ? new Date(secondBook.publishDate).getTime()
      : 0;

    return secondTime - firstTime;
  });
}

function sortByDateThenTitle(items, dateKey = "publishDate") {
  return [...items].sort((firstItem, secondItem) => {
    const firstTime = firstItem[dateKey]
      ? new Date(firstItem[dateKey]).getTime()
      : 0;
    const secondTime = secondItem[dateKey]
      ? new Date(secondItem[dateKey]).getTime()
      : 0;

    if (firstTime !== secondTime) {
      return secondTime - firstTime;
    }

    return getTitleForSort(firstItem).localeCompare(getTitleForSort(secondItem));
  });
}

function getHostname(value) {
  if (!value) {
    return "";
  }

  try {
    return new URL(value).hostname;
  } catch {
    return "";
  }
}

function toNumber(value) {
  if (typeof value === "number" && Number.isFinite(value)) {
    return value;
  }

  if (typeof value === "string" && value.trim()) {
    const parsed = Number(value);
    return Number.isFinite(parsed) ? parsed : 0;
  }

  return 0;
}

function normalizeHumanDateString(value) {
  if (typeof value !== "string") {
    return value;
  }

  return value.replace(/(\d+)(st|nd|rd|th)/gi, "$1");
}

function toIsoDate(value) {
  if (!value) {
    return "";
  }

  if (value instanceof Date) {
    return value.toISOString().slice(0, 10);
  }

  if (typeof value === "string") {
    const normalized = normalizeHumanDateString(value.trim());

    if (/^\d{4}-\d{2}-\d{2}$/.test(normalized)) {
      return normalized;
    }

    const parsed = new Date(normalized);
    return Number.isNaN(parsed.getTime())
      ? ""
      : parsed.toISOString().slice(0, 10);
  }

  return "";
}

function startOfDay(value) {
  const date = new Date(value);
  date.setHours(0, 0, 0, 0);
  return date;
}

function addDays(value, amount) {
  const date = new Date(value);
  date.setDate(date.getDate() + amount);
  return date;
}

function addMonths(value, amount) {
  const date = new Date(value);
  date.setMonth(date.getMonth() + amount, 1);
  return date;
}

function startOfMonth(value) {
  const date = startOfDay(value);
  date.setDate(1);
  return date;
}

function endOfMonth(value) {
  const date = startOfMonth(value);
  date.setMonth(date.getMonth() + 1, 0);
  return date;
}

function ensureDirectory(directory) {
  if (!fs.existsSync(directory)) {
    fs.mkdirSync(directory, { recursive: true });
  }
}

function writeJsonFile(filePath, value) {
  ensureDirectory(path.dirname(filePath));
  fs.writeFileSync(filePath, JSON.stringify(value, null, 2));
}

function readJsonFile(filePath) {
  if (!fs.existsSync(filePath)) {
    return null;
  }

  try {
    return JSON.parse(fs.readFileSync(filePath, "utf8"));
  } catch {
    return null;
  }
}

function toDateKey(value) {
  return startOfDay(value).toISOString().slice(0, 10);
}

function getIntensityLevel(score) {
  if (score >= 4.5) {
    return 4;
  }

  if (score >= 2.75) {
    return 3;
  }

  if (score >= 1.25) {
    return 2;
  }

  if (score > 0) {
    return 1;
  }

  return 0;
}

function hasStravaConfig() {
  return Boolean(process.env.STRAVA_CLIENT_ID && process.env.STRAVA_CLIENT_SECRET);
}

async function getStravaCredentials() {
  if (!hasStravaConfig()) {
    return null;
  }

  const cookieStore = await cookies();
  const persistedSession = readJsonFile(STRAVA_SESSION_FILE);
  const refreshToken =
    cookieStore.get("strava_refresh_token")?.value ??
    persistedSession?.refreshToken ??
    process.env.STRAVA_REFRESH_TOKEN ??
    "";

  if (!refreshToken) {
    return null;
  }

  return {
    clientId: process.env.STRAVA_CLIENT_ID,
    clientSecret: process.env.STRAVA_CLIENT_SECRET,
    refreshToken,
    athleteName:
      cookieStore.get("strava_athlete_name")?.value ??
      persistedSession?.athleteName ??
      "",
    connectedViaCookie: Boolean(cookieStore.get("strava_refresh_token")?.value),
  };
}

function getFaviconUrl(url) {
  const hostname = getHostname(url);
  return hostname
    ? `https://www.google.com/s2/favicons?domain=${hostname}&sz=128`
    : "";
}

async function renderMarkdown(value) {
  const processedContent = await remark().use(html).process(value || "");
  return processedContent.toString();
}

function normalizeBook(entry) {
  const { slug, frontmatter, content } = entry;
  const authors = toArray(frontmatter.authors);
  const categories = toArray(frontmatter.categories);

  if (authors.length === 0 && frontmatter.author) {
    authors.push(frontmatter.author);
  }

  if (categories.length === 0 && frontmatter.category) {
    categories.push(frontmatter.category);
  }

  return {
    slug,
    title: frontmatter.title ?? entry.baseName,
    subtitle: frontmatter.subtitle ?? "",
    author: frontmatter.author ?? authors[0] ?? "Unknown author",
    authors,
    category: frontmatter.category ?? categories[0] ?? "Uncategorized",
    categories,
    publisher: frontmatter.publisher ?? "",
    publishDate: frontmatter.publishDate ?? "",
    totalPage: frontmatter.totalPage ?? null,
    coverUrl: frontmatter.coverUrl ?? frontmatter.coverSmallUrl ?? "",
    description: frontmatter.description ?? "",
    isbn13: frontmatter.isbn13 ?? "",
    link: frontmatter.link ?? "",
    previewLink: frontmatter.previewLink ?? "",
    content,
  };
}

function normalizeWriting(entry) {
  const { slug, frontmatter, content, baseName } = entry;
  const title = frontmatter.title ?? baseName;
  const tags = toArray(frontmatter.tags ?? frontmatter.categories);
  const status = frontmatter.status ?? "Draft";

  return {
    slug,
    title,
    excerpt: frontmatter.excerpt ?? frontmatter.description ?? "",
    description: frontmatter.description ?? frontmatter.excerpt ?? "",
    publishDate: frontmatter.publishDate ?? frontmatter.date ?? "",
    updatedDate: frontmatter.updatedDate ?? "",
    status,
    tags,
    series: frontmatter.series ?? "",
    coverUrl: frontmatter.coverUrl ?? "",
    canonicalUrl: frontmatter.canonicalUrl ?? "",
    content,
  };
}

function normalizeArtwork(entry, medium) {
  const { slug, frontmatter, content, baseName } = entry;
  const dateValue = toIsoDate(frontmatter.date ?? frontmatter.publishDate);

  return {
    slug,
    title: frontmatter.title ?? baseName,
    medium,
    date: dateValue,
    dateLabel: dateValue ? formatDate(dateValue) : "",
    status: frontmatter.status ?? "In Progress",
    imageUrl:
      frontmatter["image-url"] ??
      frontmatter.imageUrl ??
      frontmatter.coverUrl ??
      "",
    description: frontmatter.description ?? "",
    tools: toArray(frontmatter.tools),
    tags: toArray(frontmatter.tags),
    content,
  };
}

function normalizeAcademiaEntry(entry) {
  const { slug, frontmatter, content, baseName } = entry;
  const title = frontmatter.title ?? baseName;
  const status = frontmatter.status ?? "Interested";
  const dateValue =
    toIsoDate(frontmatter.publishDate ?? frontmatter.updatedDate ?? frontmatter.date) ||
    "";

  return {
    slug,
    title,
    section: frontmatter.section ?? "Online Courses & Programs",
    provider: frontmatter.provider ?? "",
    status,
    progress: frontmatter.progress ?? "",
    url: frontmatter.url ?? "",
    description: frontmatter.description ?? frontmatter.excerpt ?? "",
    notes: frontmatter.notes ?? "",
    tags: toArray(frontmatter.tags),
    date: dateValue,
    dateLabel: dateValue ? formatDate(dateValue) : "",
    content,
  };
}

function normalizeStravaActivity(activity) {
  const movingTimeMinutes = Math.round(
    toNumber(activity.moving_time ?? activity.elapsed_time) / 60,
  );
  const distanceKm = toNumber(activity.distance) / 1000;
  const elevationGainM = toNumber(activity.total_elevation_gain);
  const activityDate = toIsoDate(
    activity.start_date_local ?? activity.start_date ?? "",
  );
  const score =
    movingTimeMinutes / 20 +
    distanceKm * 0.9 +
    elevationGainM / 250;

  return {
    slug: `strava-${activity.id}`,
    id: activity.id,
    title: activity.name ?? activity.sport_type ?? activity.type ?? "Workout",
    activityDate,
    type: activity.sport_type ?? activity.type ?? "Workout",
    durationMinutes: movingTimeMinutes,
    distanceKm,
    elevationGainM,
    steps: 0,
    calories: toNumber(activity.calories),
    source: "Strava",
    description: activity.description ?? "",
    score,
    externalUrl: `https://www.strava.com/activities/${activity.id}`,
    content: "",
  };
}

async function refreshStravaAccessToken() {
  const credentials = await getStravaCredentials();

  if (!credentials) {
    throw new Error("Missing Strava credentials");
  }

  const response = await fetch(STRAVA_OAUTH_URL, {
    method: "POST",
    headers: {
      "content-type": "application/json",
    },
    body: JSON.stringify({
      client_id: credentials.clientId,
      client_secret: credentials.clientSecret,
      grant_type: "refresh_token",
      refresh_token: credentials.refreshToken,
    }),
    next: {
      revalidate: 1800,
    },
  });

  if (!response.ok) {
    throw new Error(`Failed to refresh Strava token: ${response.status}`);
  }

  const payload = await response.json();

  if (!payload.access_token) {
    throw new Error("Strava token response did not include an access token");
  }

  const refreshed = {
    accessToken: payload.access_token,
    refreshToken: payload.refresh_token || credentials.refreshToken,
    athleteName: credentials.athleteName || "",
    athleteId: "",
  };

  const athleteResponse = await fetch(`${STRAVA_API_URL}/athlete`, {
    headers: {
      Authorization: `Bearer ${refreshed.accessToken}`,
    },
    next: {
      revalidate: 1800,
    },
  });

  if (!athleteResponse.ok) {
    throw new Error(`Failed to fetch Strava athlete: ${athleteResponse.status}`);
  }

  const athletePayload = await athleteResponse.json();
  const allowedAthleteId = process.env.STRAVA_ALLOWED_ATHLETE_ID?.trim() ?? "";
  const athleteId = athletePayload?.id ? String(athletePayload.id) : "";

  if (allowedAthleteId && athleteId && athleteId !== allowedAthleteId) {
    throw new Error("The connected Strava athlete is not allowed for this site.");
  }

  refreshed.athleteId = athleteId;
  refreshed.athleteName =
    refreshed.athleteName ||
    [athletePayload?.firstname, athletePayload?.lastname].filter(Boolean).join(" ");

  writeJsonFile(STRAVA_SESSION_FILE, {
    refreshToken: refreshed.refreshToken,
    athleteName: refreshed.athleteName,
    athleteId: refreshed.athleteId,
  });

  return refreshed;
}

async function fetchStravaActivities() {
  const { accessToken, athleteName } = await refreshStravaAccessToken();
  const today = startOfDay(new Date());
  const rangeStart = startOfMonth(addMonths(today, -11));
  const after = Math.floor(rangeStart.getTime() / 1000);
  const activities = [];
  let page = 1;

  while (page <= 10) {
    const response = await fetch(
      `${STRAVA_API_URL}/athlete/activities?after=${after}&page=${page}&per_page=200`,
      {
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
        next: {
          revalidate: 1800,
        },
      },
    );

    if (!response.ok) {
      throw new Error(`Failed to fetch Strava activities: ${response.status}`);
    }

    const payload = await response.json();

    if (!Array.isArray(payload) || payload.length === 0) {
      break;
    }

    activities.push(...payload.map(normalizeStravaActivity));

    if (payload.length < 200) {
      break;
    }

    page += 1;
  }

  return {
    activities: sortByDateThenTitle(activities, "activityDate"),
    athleteName,
  };
}

function parseRubiksTimeToSeconds(value) {
  if (typeof value !== "string" || !value.trim()) {
    return null;
  }

  const normalized = value.trim();
  const parts = normalized.split(":");

  if (parts.length === 3) {
    const [minutesPart, secondsPart, centisecondsPart] = parts;
    const minutes = Number(minutesPart);
    const seconds = Number(secondsPart);
    const centiseconds = Number(centisecondsPart);

    if (
      !Number.isFinite(minutes) ||
      !Number.isFinite(seconds) ||
      !Number.isFinite(centiseconds)
    ) {
      return null;
    }

    return minutes * 60 + seconds + centiseconds / 100;
  }

  if (parts.length === 2) {
    const [minutesPart, secondsPart] = parts;
    const minutes = Number(minutesPart);
    const seconds = Number(secondsPart);

    if (!Number.isFinite(minutes) || !Number.isFinite(seconds)) {
      return null;
    }

    return minutes * 60 + seconds;
  }

  if (parts.length === 1) {
    const parsed = Number(normalized);
    return Number.isFinite(parsed) ? parsed : null;
  }

  return null;
}

function formatRubiksSeconds(totalSeconds) {
  if (!Number.isFinite(totalSeconds)) {
    return "NA";
  }

  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds - minutes * 60;
  return `${minutes}:${seconds.toFixed(2).padStart(5, "0")}`;
}

function extractRawFrontmatterValue(rawFileContents, fieldName) {
  if (typeof rawFileContents !== "string") {
    return "";
  }

  const escapedFieldName = fieldName.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const match = rawFileContents.match(
    new RegExp(`^${escapedFieldName}:\\s*(.+)$`, "m"),
  );

  if (!match?.[1]) {
    return "";
  }

  return match[1].trim().replace(/^["']|["']$/g, "");
}

function formatRubiksDateTitle(value) {
  const date = startOfDay(value);
  const day = date.getDate();
  const remainder = day % 10;
  const teen = day % 100;
  const suffix =
    teen >= 11 && teen <= 13
      ? "th"
      : remainder === 1
        ? "st"
        : remainder === 2
          ? "nd"
          : remainder === 3
            ? "rd"
            : "th";

  return `${date.toLocaleString("en", { month: "long" })} ${day}${suffix}, ${date.getFullYear()}`;
}

function normalizeRubiksPractice(entry) {
  const { slug, baseName, frontmatter, content, rawFileContents } = entry;
  const dateLabel =
    extractRawFrontmatterValue(rawFileContents, "Date") ||
    frontmatter.Date ||
    "";
  const solveTime =
    extractRawFrontmatterValue(rawFileContents, "Time( Mins )") ||
    (typeof frontmatter["Time( Mins )"] === "string"
      ? frontmatter["Time( Mins )"]
      : "");
  const seconds = parseRubiksTimeToSeconds(solveTime);
  const match = baseName.match(/Practice \((\d+)\)/);
  const practiceNumber = match ? Number(match[1]) : null;
  const parsedDate = toIsoDate(dateLabel);

  return {
    slug,
    title: baseName,
    practiceNumber,
    playerName: "Personal practice",
    dateLabel,
    activityDate: parsedDate,
    solveTime: seconds !== null ? formatRubiksSeconds(seconds) : "",
    seconds,
    content,
  };
}

function normalizeRubiksCompetitionSolve(entry) {
  const { slug, baseName, frontmatter, content, rawFileContents } = entry;
  const dateLabel =
    extractRawFrontmatterValue(rawFileContents, "Date") ||
    frontmatter.Date ||
    "";
  const solveTime =
    extractRawFrontmatterValue(rawFileContents, "Time( Mins )") ||
    (typeof frontmatter["Time( Mins )"] === "string"
      ? frontmatter["Time( Mins )"]
      : "");
  const playerName =
    extractRawFrontmatterValue(rawFileContents, "Player") ||
    frontmatter.Player ||
    "Player";
  const email =
    extractRawFrontmatterValue(rawFileContents, "Email") ||
    frontmatter.Email ||
    "";
  const userId =
    extractRawFrontmatterValue(rawFileContents, "User ID") ||
    frontmatter["User ID"] ||
    "";
  const photoUrl =
    extractRawFrontmatterValue(rawFileContents, "Photo URL") ||
    frontmatter["Photo URL"] ||
    "";
  const recordedAtRaw =
    extractRawFrontmatterValue(rawFileContents, "Recorded At") ||
    frontmatter["Recorded At"] ||
    "";
  const seconds = parseRubiksTimeToSeconds(solveTime);
  const match = baseName.match(/Competition \((\d+)\)/);
  const competitionNumber = match ? Number(match[1]) : null;
  const parsedDate = toIsoDate(recordedAtRaw || dateLabel);

  return {
    slug,
    id: slug,
    title: baseName,
    competitionNumber,
    playerName,
    email,
    userId,
    photoUrl,
    dateLabel,
    recordedAt: parsedDate || "",
    activityDate: parsedDate || "",
    solveTime: seconds !== null ? formatRubiksSeconds(seconds) : "",
    seconds,
    content,
  };
}

async function normalizeRubiksGuideEntry(entry) {
  const htmlContent = await renderMarkdown(entry.content);

  return {
    slug: entry.slug,
    title: entry.baseName,
    contentHtml: htmlContent,
  };
}

export function getAllRubiksPractices() {
  return sortByDateThenTitle(
    getMarkdownFiles(RUBIKS_PRACTICE_DIRECTORY)
      .map((file) => getMarkdownEntry(RUBIKS_PRACTICE_DIRECTORY, file))
      .map(normalizeRubiksPractice),
    "activityDate",
  );
}

export async function getRubiksGuide() {
  const steps = sortByTitle(
    getMarkdownFiles(RUBIKS_GUIDE_DIRECTORY).map((file) =>
      getMarkdownEntry(RUBIKS_GUIDE_DIRECTORY, file),
    ),
  );

  return Promise.all(steps.map(normalizeRubiksGuideEntry));
}

export function getAllArtworks() {
  const pixelArt = getMarkdownFiles(PIXEL_ART_DIRECTORY).map((file) =>
    normalizeArtwork(getMarkdownEntry(PIXEL_ART_DIRECTORY, file), "Pixel Art"),
  );
  const sketches = getMarkdownFiles(SKETCHES_DIRECTORY).map((file) =>
    normalizeArtwork(getMarkdownEntry(SKETCHES_DIRECTORY, file), "Sketch"),
  );

  return sortByDateThenTitle([...pixelArt, ...sketches], "date");
}

export function getArtOverview() {
  const artworks = getAllArtworks();
  const pixelArt = artworks.filter((artwork) => artwork.medium === "Pixel Art");
  const sketches = artworks.filter((artwork) => artwork.medium === "Sketch");

  return {
    artworks,
    pixelArt,
    sketches,
    stats: {
      total: artworks.length,
      pixelArt: pixelArt.length,
      sketches: sketches.length,
    },
  };
}

export function getAllAcademiaEntries() {
  return sortByDateThenTitle(
    getMarkdownFiles(ACADEMIA_DIRECTORY)
      .map((file) => getMarkdownEntry(ACADEMIA_DIRECTORY, file))
      .map(normalizeAcademiaEntry),
    "date",
  );
}

export function getAcademiaOverview() {
  const entries = getAllAcademiaEntries();
  const dropped = entries.filter((entry) =>
    /dropped|dropout|withdrawn/i.test(entry.status),
  );
  const ongoing = entries.filter((entry) =>
    /doing|ongoing|in progress|current/i.test(entry.status),
  );
  const interested = entries.filter((entry) =>
    !dropped.includes(entry) && !ongoing.includes(entry),
  );
  const formalEducation = entries.filter(
    (entry) => entry.section === "Formal Education",
  );
  const onlinePrograms = entries.filter(
    (entry) => entry.section === "Online Courses & Programs",
  );

  return {
    entries,
    formalEducation,
    onlinePrograms,
    dropped,
    ongoing,
    interested,
    stats: {
      total: entries.length,
      dropped: dropped.length,
      ongoing: ongoing.length,
      interested: interested.length,
    },
  };
}

export async function getRubiksOverview() {
  const practices = getAllRubiksPractices();
  const solvedPractices = practices.filter((practice) => practice.seconds !== null);
  const lineData = solvedPractices
    .slice()
    .sort((firstPractice, secondPractice) => {
      const firstTime = firstPractice.activityDate
        ? new Date(firstPractice.activityDate).getTime()
        : 0;
      const secondTime = secondPractice.activityDate
        ? new Date(secondPractice.activityDate).getTime()
        : 0;

      if (firstTime !== secondTime) {
        return firstTime - secondTime;
      }

      const firstNumber = firstPractice.practiceNumber ?? 0;
      const secondNumber = secondPractice.practiceNumber ?? 0;

      if (firstNumber !== secondNumber) {
        return firstNumber - secondNumber;
      }

      return firstPractice.title.localeCompare(secondPractice.title);
    })
    .map((practice) => ({
      label: practice.dateLabel || practice.title,
      seconds: practice.seconds,
      solveTime: practice.solveTime,
      title: practice.title,
      playerName: practice.playerName,
      series: "practice",
      dateValue: practice.activityDate || "",
    }));

  const bestSeconds =
    solvedPractices.length > 0
      ? Math.min(...solvedPractices.map((practice) => practice.seconds))
      : null;
  const latest = solvedPractices[0] ?? null;
  const averageSeconds =
    solvedPractices.length > 0
      ? solvedPractices.reduce((total, practice) => total + practice.seconds, 0) /
        solvedPractices.length
      : null;

  return {
    practices,
    guide: await getRubiksGuide(),
    stats: {
      totalPractices: practices.length,
      solvedPractices: solvedPractices.length,
      bestTime: bestSeconds !== null ? formatRubiksSeconds(bestSeconds) : "NA",
      latestTime: latest?.solveTime ?? "NA",
      averageTime:
        averageSeconds !== null ? formatRubiksSeconds(averageSeconds) : "NA",
    },
    chart: lineData,
  };
}

function isRubiksOwner(user) {
  return Boolean(
    user?.email && user.email.toLowerCase() === SITE_OWNER_EMAIL.toLowerCase(),
  );
}

export function isSiteOwnerEmail(email) {
  return Boolean(
    email && email.toLowerCase() === SITE_OWNER_EMAIL.toLowerCase(),
  );
}

export async function getFirebaseSessionUser() {
  if (!hasFirebaseAdminConfig()) {
    return null;
  }

  const cookieStore = await cookies();
  const idToken = cookieStore.get("firebase_id_token")?.value ?? "";

  if (!idToken) {
    return null;
  }

  try {
    const decodedToken = await getFirebaseAdminAuth().verifyIdToken(idToken);

    return {
      uid: decodedToken.uid,
      email: decodedToken.email ?? "",
      name: decodedToken.name ?? decodedToken.email ?? "",
      picture: decodedToken.picture ?? "",
      isOwner: isRubiksOwner(decodedToken),
      isAdmin: isRubiksOwner(decodedToken),
    };
  } catch {
    return null;
  }
}

export async function addRubiksCompetitionSolve({
  elapsedMs,
  fileName = "",
  recordedAt = new Date(),
}) {
  const sessionUser = await getFirebaseSessionUser();

  if (!sessionUser) {
    return null;
  }

  const elapsed = Number(elapsedMs);

  if (!Number.isFinite(elapsed) || elapsed <= 0) {
    return null;
  }

  const seconds = elapsed / 1000;
  const solve = {
    userId: sessionUser.uid,
    playerName: sessionUser.name || sessionUser.email,
    email: sessionUser.email,
    photoUrl: sessionUser.picture || "",
    elapsedMs: elapsed,
    seconds,
    solveTime: formatRubiksSeconds(seconds),
    recordedAt: new Date(recordedAt).toISOString(),
  };

  ensureDirectory(RUBIKS_COMPETITION_DIRECTORY);

  const existingFiles = fs
    .readdirSync(RUBIKS_COMPETITION_DIRECTORY)
    .filter((entry) => entry.endsWith(".md"));
  const nextNumber =
    existingFiles.reduce((highest, entry) => {
      const match = entry.match(/Competition \((\d+)\)/);
      return Math.max(highest, match ? Number(match[1]) : 0);
    }, 0) + 1;
  const dateLabel = formatRubiksDateTitle(recordedAt);
  const nextFileName = fileName || `Competition (${nextNumber}) - ${dateLabel}.md`;
  const fullPath = path.join(RUBIKS_COMPETITION_DIRECTORY, nextFileName);
  const frontmatterSolveTime = `${Math.floor(seconds / 60)}:${String(
    Math.floor(seconds % 60),
  ).padStart(2, "0")}:${String(Math.round((seconds % 1) * 100)).padStart(2, "0")}`;

  if (!fs.existsSync(fullPath)) {
    fs.writeFileSync(
      fullPath,
      `---
Date: ${dateLabel}
Time( Mins ): ${frontmatterSolveTime}
Player: ${solve.playerName}
Email: ${solve.email}
User ID: ${solve.userId}
Photo URL: ${solve.photoUrl}
Recorded At: ${solve.recordedAt}
---

# Notes

`,
    );
  }

  return {
    id: slugify(nextFileName),
    ...solve,
    fileName: nextFileName,
  };
}

function buildRubiksCompetitionSummary(solves, currentUser = null) {
  const grouped = new Map();

  for (const solve of solves) {
    const groupKey = solve.userId || solve.email || solve.playerName;
    const current = grouped.get(groupKey) ?? {
      playerName: solve.playerName,
      photoUrl: solve.photoUrl ?? "",
      bestSeconds: Number.POSITIVE_INFINITY,
      attemptCount: 0,
      totalSeconds: 0,
    };

    current.photoUrl = current.photoUrl || solve.photoUrl || "";
    current.bestSeconds = Math.min(current.bestSeconds, solve.seconds);
    current.attemptCount += 1;
    current.totalSeconds += solve.seconds;
    grouped.set(groupKey, current);
  }

  const leaderboard = Array.from(grouped.values())
    .map((entry) => ({
      ...entry,
      bestTime: formatRubiksSeconds(entry.bestSeconds),
      averageTime: formatRubiksSeconds(entry.totalSeconds / entry.attemptCount),
    }))
    .sort((firstEntry, secondEntry) => {
      if (firstEntry.bestSeconds !== secondEntry.bestSeconds) {
        return firstEntry.bestSeconds - secondEntry.bestSeconds;
      }

      return secondEntry.attemptCount - firstEntry.attemptCount;
    });

  const chart = solves
    .slice()
    .sort((firstSolve, secondSolve) => {
      const firstTime = firstSolve.recordedAt
        ? new Date(firstSolve.recordedAt).getTime()
        : 0;
      const secondTime = secondSolve.recordedAt
        ? new Date(secondSolve.recordedAt).getTime()
        : 0;

      return firstTime - secondTime;
    })
    .map((solve) => ({
      label: solve.playerName,
      seconds: solve.seconds,
      solveTime: solve.solveTime,
      title: solve.playerName,
      playerName: solve.playerName,
      photoUrl: solve.photoUrl ?? "",
      series: "competition",
      dateValue: solve.recordedAt ?? "",
    }));

  return {
    currentUser,
    leaderboard,
    recentSolves: solves.slice(0, 10),
    chart,
  };
}

export async function getRubiksCompetitionState() {
  const currentUser = await getFirebaseSessionUser();
  const solves = sortByDateThenTitle(
    getMarkdownFiles(RUBIKS_COMPETITION_DIRECTORY)
      .map((file) => getMarkdownEntry(RUBIKS_COMPETITION_DIRECTORY, file))
      .map(normalizeRubiksCompetitionSolve)
      .filter((solve) => solve.seconds !== null),
    "activityDate",
  );

  return buildRubiksCompetitionSummary(solves, currentUser);
}

export function getNextRubiksPracticeMetadata(referenceDate = new Date()) {
  const practices = getAllRubiksPractices();
  const nextNumber =
    practices.reduce(
      (highest, practice) => Math.max(highest, practice.practiceNumber ?? 0),
      0,
    ) + 1;
  const dateLabel = formatRubiksDateTitle(referenceDate);
  const fileName = `Practice (${nextNumber}) - ${dateLabel}.md`;

  return {
    nextNumber,
    dateLabel,
    fileName,
    fullPath: path.join(RUBIKS_PRACTICE_DIRECTORY, fileName),
  };
}

function buildFitnessHeatmap(dayMap, today) {
  const months = [];
  const firstMonth = startOfMonth(addMonths(today, -11));

  for (let monthOffset = 0; monthOffset < 12; monthOffset += 1) {
    const monthDate = addMonths(firstMonth, monthOffset);
    const monthStart = startOfMonth(monthDate);
    const monthEnd = endOfMonth(monthDate);
    const isCurrentMonth =
      monthStart.getMonth() === today.getMonth() &&
      monthStart.getFullYear() === today.getFullYear();
    const visibleEnd = isCurrentMonth ? today : monthEnd;
    const offset = monthStart.getDay();
    const totalDays =
      Math.floor(
        (startOfDay(visibleEnd).getTime() - monthStart.getTime()) /
          (1000 * 60 * 60 * 24),
      ) + 1;
    const columns = Math.ceil((offset + totalDays) / 7);
    const cells = [];

    for (let column = 0; column < columns; column += 1) {
      for (let row = 0; row < 7; row += 1) {
        const dayNumber = column * 7 + row - offset + 1;

        if (dayNumber < 1 || dayNumber > totalDays) {
          cells.push({
            key: `${monthStart.toISOString()}-${column}-${row}`,
            isPlaceholder: true,
          });
          continue;
        }

        const currentDate = new Date(monthStart);
        currentDate.setDate(dayNumber);
        const key = toDateKey(currentDate);
        const bucket = dayMap.get(key);

        cells.push({
          key,
          date: key,
          count: bucket?.count ?? 0,
          durationMinutes: bucket?.durationMinutes ?? 0,
          level: getIntensityLevel(bucket?.score ?? 0),
          isPlaceholder: false,
        });
      }
    }

    months.push({
      key: `${monthStart.getFullYear()}-${monthStart.getMonth()}`,
      label: monthStart.toLocaleString("en", { month: "short" }),
      columns,
      cells,
    });
  }

  return {
    months,
    totalActiveDaysInRange: Array.from(dayMap.keys()).filter((key) => {
      const date = new Date(key);
      return date >= firstMonth && date <= today;
    }).length,
  };
}

async function getFitnessActivitiesWithSource() {
  const credentials = await getStravaCredentials();

  if (!credentials) {
    return {
      activities: [],
      source: "disconnected",
      athleteName: "",
    };
  }

  try {
    const strava = await fetchStravaActivities();
    return {
      activities: strava.activities,
      source: "strava",
      athleteName: strava.athleteName,
    };
  } catch {
    return {
      activities: [],
      source: "disconnected",
      athleteName: credentials.athleteName,
    };
  }
}

function normalizePerson(entry) {
  const { frontmatter, content, baseName } = entry;
  const name = frontmatter.name ?? frontmatter.title ?? baseName;
  const url = frontmatter.url ?? "";
  const tags = toArray(frontmatter.tags ?? frontmatter.categories);
  const roles = toArray(frontmatter.roles ?? frontmatter.role);

  return {
    slug: entry.slug,
    name,
    title: frontmatter.title ?? "",
    url,
    hostname: getHostname(url),
    faviconUrl: getFaviconUrl(url),
    tags,
    role: frontmatter.role ?? roles[0] ?? "",
    roles,
    company: frontmatter.company ?? "",
    location: frontmatter.location ?? "",
    description: frontmatter.description ?? "",
    content,
  };
}

function normalizeExternalResource(entry) {
  const { frontmatter, content, baseName } = entry;
  const name = frontmatter.name ?? frontmatter.title ?? baseName;
  const url = frontmatter.url ?? "";
  const base = frontmatter.Base ?? frontmatter.base ?? "";
  const tags = toArray(frontmatter.tags ?? frontmatter.categories);

  return {
    slug: entry.slug,
    name,
    title: frontmatter.title ?? "",
    url,
    base,
    hostname: getHostname(url),
    faviconUrl: getFaviconUrl(url),
    tags,
    description: frontmatter.description ?? "",
    content,
  };
}

function normalizeBird(entry) {
  const { frontmatter, content, baseName, slug } = entry;
  const birdName =
    frontmatter.name ?? frontmatter.title ?? baseName.replace(/[-_]+/g, " ");
  const seenDate =
    frontmatter.seenDate instanceof Date
      ? frontmatter.seenDate.toISOString().slice(0, 10)
      : frontmatter.seenDate ?? "";

  return {
    slug,
    name: birdName,
    seenDate,
    location: frontmatter.location ?? "",
    notes: frontmatter.notes ?? "",
    description: frontmatter.description ?? "",
    imageUrl: frontmatter["image-url"] ?? frontmatter.imageUrl ?? "",
    imagePosition:
      frontmatter["image-position"] ??
      frontmatter.imagePosition ??
      "center",
    speciesCode:
      frontmatter.speciesCode ??
      frontmatter.macaulaySpeciesCode ??
      frontmatter.ebirdSpeciesCode ??
      "",
    macaulayAssetId: frontmatter.macaulayAssetId ?? frontmatter.audioAssetId ?? "",
    content,
  };
}

function getInstrumentDirectories() {
  if (!fs.existsSync(INSTRUMENTS_DIRECTORY)) {
    return [];
  }

  return fs
    .readdirSync(INSTRUMENTS_DIRECTORY, { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name);
}

function getInstrumentLabel(instrument) {
  if (instrument === "piano") {
    return "Piano";
  }

  if (instrument === "drums") {
    return "Drums";
  }

  if (instrument === "flute") {
    return "Flute";
  }

  return instrument.charAt(0).toUpperCase() + instrument.slice(1);
}

function normalizeSong(entry, instrument) {
  const { frontmatter, content, baseName, slug } = entry;
  const songTitle = frontmatter.title ?? baseName;
  const noteList = toArray(frontmatter.notes);
  const pianoEmbedId = frontmatter.pianoEmbedId ?? "";
  const pianoEmbedUrl = frontmatter.pianoEmbedUrl
    ? frontmatter.pianoEmbedUrl
    : instrument === "piano"
      ? pianoEmbedId
        ? `https://4four.io/embed/piano/${pianoEmbedId}`
        : DEFAULT_PIANO_EMBED_URL
      : "";

  return {
    slug,
    instrument,
    instrumentLabel: getInstrumentLabel(instrument),
    title: songTitle,
    composer: frontmatter.composer ?? "",
    difficulty: frontmatter.difficulty ?? "",
    tempo: frontmatter.tempo ?? "",
    key: frontmatter.key ?? "",
    notes: noteList,
    recordingUrl: frontmatter.recordingUrl ?? "",
    pianoEmbedId,
    pianoEmbedUrl,
    description: frontmatter.description ?? "",
    content,
  };
}

function extractQuotedValue(source, pattern) {
  const match = source.match(pattern);
  return match?.[1] ?? "";
}

function decodeHtmlEntities(value) {
  return value
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">");
}

function stripHtml(value) {
  return decodeHtmlEntities(
    value
      .replace(/<style[\s\S]*?<\/style>/gi, "")
      .replace(/<sup[\s\S]*?<\/sup>/gi, "")
      .replace(/<span[^>]*class="mw-editsection"[\s\S]*?<\/span>/gi, "")
      .replace(/<br\s*\/?>/gi, "\n")
      .replace(/<\/p>\s*<p[^>]*>/gi, "\n\n")
      .replace(/<[^>]+>/g, " ")
      .replace(/\s+\n/g, "\n")
      .replace(/\n\s+/g, "\n")
      .replace(/[ \t]{2,}/g, " ")
      .trim(),
  );
}

function toSentenceCase(value) {
  if (!value) {
    return "";
  }

  return value.charAt(0).toUpperCase() + value.slice(1);
}

function normalizeWikipediaSectionTitle(value) {
  return value.toLowerCase().replace(/[^a-z]+/g, " ").trim();
}

async function fetchWikipediaSectionText(pageTitle, sectionIndex) {
  if (!pageTitle || sectionIndex == null) {
    return "";
  }

  const url = new URL(WIKIPEDIA_API_URL);
  url.searchParams.set("action", "parse");
  url.searchParams.set("page", pageTitle);
  url.searchParams.set("prop", "text");
  url.searchParams.set("section", String(sectionIndex));
  url.searchParams.set("formatversion", "2");
  url.searchParams.set("format", "json");
  url.searchParams.set("origin", "*");

  const response = await fetchWithTimeout(url, {
    next: {
      revalidate: 86400,
    },
  });

  if (!response?.ok) {
    return "";
  }

  const payload = await response.json();
  const html = payload.parse?.text ?? "";
  return stripHtml(html);
}

async function fetchWikipediaSections(pageTitle) {
  if (!pageTitle) {
    return [];
  }

  const url = new URL(WIKIPEDIA_API_URL);
  url.searchParams.set("action", "parse");
  url.searchParams.set("page", pageTitle);
  url.searchParams.set("prop", "sections");
  url.searchParams.set("format", "json");
  url.searchParams.set("origin", "*");

  const response = await fetchWithTimeout(url, {
    next: {
      revalidate: 86400,
    },
  });

  if (!response?.ok) {
    return [];
  }

  const payload = await response.json();
  const sections = payload.parse?.sections ?? [];
  const sectionGroups = [
    {
      key: "description",
      label: "Description",
      matches: ["description", "identification", "field identification"],
    },
    {
      key: "distribution",
      label: "Distribution",
      matches: ["distribution", "range", "distribution and habitat"],
    },
    {
      key: "habitat",
      label: "Habitat",
      matches: ["habitat", "distribution and habitat", "habitat and distribution"],
    },
    {
      key: "behaviour",
      label: "Behaviour",
      matches: ["behaviour", "behavior", "behaviour and ecology", "behavior and ecology"],
    },
    {
      key: "diet",
      label: "Diet",
      matches: ["diet", "feeding", "diet and feeding", "food and feeding"],
    },
    {
      key: "breeding",
      label: "Breeding",
      matches: ["breeding", "reproduction", "nesting"],
    },
  ];

  const matchedSections = sectionGroups
    .map((group) => {
      const section = sections.find((entry) => {
        const normalized = normalizeWikipediaSectionTitle(entry.line ?? "");
        return group.matches.some((match) => normalized === match);
      });

      return section
        ? {
            key: group.key,
            label: group.label,
            index: section.index,
          }
        : null;
    })
    .filter(Boolean);

  const sectionEntries = await Promise.all(
    matchedSections.map(async (section) => ({
      ...section,
      text: await fetchWikipediaSectionText(pageTitle, section.index),
    })),
  );

  return sectionEntries
    .map((section) => ({
      key: section.key,
      label: section.label || toSentenceCase(section.key),
      text: section.text,
    }))
    .filter((section) => section.text);
}

function buildMacaulaySpeciesUrl(speciesCode) {
  if (!speciesCode) {
    return "";
  }

  const url = new URL(MACAULAY_SEARCH_URL);
  url.searchParams.set("taxonCode", speciesCode);

  return url.toString();
}

function buildWikipediaPageUrl(title) {
  return title ? `https://en.wikipedia.org/wiki/${encodeURIComponent(title.replace(/ /g, "_"))}` : "";
}

async function fetchWithTimeout(url, options = {}) {
  try {
    return await fetch(url, {
      ...options,
      signal: AbortSignal.timeout(EXTERNAL_FETCH_TIMEOUT_MS),
    });
  } catch {
    return null;
  }
}

async function fetchMacaulayAsset(assetId) {
  if (!assetId) {
    return null;
  }

  const response = await fetchWithTimeout(`${MACAULAY_ASSET_URL}/${assetId}`, {
    next: {
      revalidate: 86400,
    },
  });

  if (!response?.ok) {
    return null;
  }

  const html = await response.text();
  const commonName =
    extractQuotedValue(html, /primaryComName:"([^"]+)"/) ||
    extractQuotedValue(html, /comName:"([^"]+)"/);
  const scientificName = extractQuotedValue(html, /sciName:"([^"]+)"/);
  const family = extractQuotedValue(html, /family:"([^"]+)"/);
  const order = extractQuotedValue(html, /order1:"([^"]+)"/);
  const speciesCode =
    extractQuotedValue(html, /speciesCode:"([^"]+)"/) ||
    extractQuotedValue(html, /reportAs:"([^"]+)"/);
  const userDisplayName = extractQuotedValue(html, /userDisplayName:"([^"]+)"/);
  const mediaFileName = extractQuotedValue(html, /mediaFileName:"([^"]+)"/);
  const mimeType = extractQuotedValue(html, /mimeType:"([^"]+)"/);
  const mediaType = extractQuotedValue(html, /mediaType:"([^"]+)"/);
  const countryName = extractQuotedValue(html, /countryName:"([^"]+)"/);
  const subnational1Name = extractQuotedValue(html, /subnational1Name:"([^"]+)"/);
  const locationName = extractQuotedValue(html, /name:"([^"]+)"/);
  const observationDate = extractQuotedValue(html, /obsDtDisplay:"([^"]+)"/);
  const previewImageUrl =
    extractQuotedValue(
      html,
      /og:image" content="(https:\/\/cdn\.download\.ams\.birds\.cornell\.edu\/api\/v2\/asset\/[^"]+)"/,
    ) ||
    `https://cdn.download.ams.birds.cornell.edu/api/v2/asset/${assetId}/default/preview`;

  return {
    assetId: String(assetId),
    commonName,
    scientificName,
    family,
    order,
    speciesCode,
    recordist: userDisplayName,
    mediaFileName,
    mimeType,
    mediaType,
    observationDate,
    locationName,
    region: [subnational1Name, countryName].filter(Boolean),
    previewImageUrl,
    assetUrl: `${MACAULAY_ASSET_URL}/${assetId}`,
    audioUrl: `${MACAULAY_AUDIO_CDN_URL}/${assetId}`,
    speciesUrl: buildMacaulaySpeciesUrl(speciesCode),
  };
}

async function fetchBirdAudio(name, options = {}) {
  const { speciesCode = "", macaulayAssetId = "" } = options;

  if (!macaulayAssetId) {
    return null;
  }

  if (macaulayAssetId) {
    const asset = await fetchMacaulayAsset(macaulayAssetId);

    if (asset) {
      return asset;
    }
  }

  return {
    speciesCode,
    speciesUrl: buildMacaulaySpeciesUrl(speciesCode),
    searchUrl: buildMacaulaySpeciesUrl(speciesCode),
  };
}

function normalizeWikipediaLookupValue(value) {
  return value
    .toLowerCase()
    .replace(/[_-]+/g, " ")
    .replace(/[^a-z0-9 ]+/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

function getWikipediaTitleCandidates(name) {
  const base = name.trim();
  const compact = base.replace(/\s*-\s*/g, " ");
  const candidates = [
    base,
    compact,
    compact.replace(/\bGray\b/g, "Grey"),
    compact.replace(/\bgrey\b/g, "grey"),
    compact.replace(/\bEgret\b/g, "egret"),
    compact.replace(/\bKingfisher\b/g, "kingfisher"),
    compact.replace(/\bKite\b/g, "kite"),
  ];

  return Array.from(new Set(candidates.filter(Boolean)));
}

async function fetchWikipediaSummaryByTitle(title) {
  const response = await fetchWithTimeout(
    `${WIKIPEDIA_SUMMARY_URL}/${encodeURIComponent(title)}`,
    {
      next: {
        revalidate: 86400,
      },
    },
  );

  if (!response?.ok) {
    return null;
  }

  return response.json();
}

async function searchWikipediaTitles(query, limit = 8) {
  const searchUrl = new URL(WIKIPEDIA_API_URL);
  searchUrl.searchParams.set("action", "query");
  searchUrl.searchParams.set("list", "search");
  searchUrl.searchParams.set("srsearch", query);
  searchUrl.searchParams.set("srlimit", String(limit));
  searchUrl.searchParams.set("format", "json");
  searchUrl.searchParams.set("origin", "*");

  const response = await fetchWithTimeout(searchUrl, {
    next: {
      revalidate: 86400,
    },
  });

  if (!response?.ok) {
    return [];
  }

  const payload = await response.json();
  const matches = Array.isArray(payload?.query?.search) ? payload.query.search : [];
  return matches.map((match) => match.title).filter(Boolean);
}

function isBirdWikipediaSummary(summary) {
  if (!summary || summary.type === "disambiguation") {
    return false;
  }

  const text = `${summary.description ?? ""} ${summary.extract ?? ""}`.toLowerCase();

  return (
    text.includes("bird") ||
    text.includes("avian") ||
    text.includes("family of birds") ||
    text.includes("genus of birds") ||
    text.includes("species of bird")
  );
}

async function resolveWikipediaBirdPage(name) {
  for (const candidate of getWikipediaTitleCandidates(name)) {
    const summary = await fetchWikipediaSummaryByTitle(candidate);

    if (isBirdWikipediaSummary(summary)) {
      return {
        pageTitle: summary.title ?? candidate,
        summary,
      };
    }
  }

  const searchUrl = new URL(WIKIPEDIA_API_URL);
  searchUrl.searchParams.set("action", "query");
  searchUrl.searchParams.set("list", "search");
  searchUrl.searchParams.set("srsearch", name);
  searchUrl.searchParams.set("srlimit", "5");
  searchUrl.searchParams.set("format", "json");
  searchUrl.searchParams.set("origin", "*");

  const searchResponse = await fetchWithTimeout(searchUrl, {
    next: {
      revalidate: 86400,
    },
  });

  if (!searchResponse?.ok) {
    return { pageTitle: "", summary: null };
  }

  const searchPayload = await searchResponse.json();
  const matches = searchPayload.query?.search ?? [];
  const normalizedName = normalizeWikipediaLookupValue(name);

  for (const match of matches) {
    const summary = await fetchWikipediaSummaryByTitle(match.title);

    if (!isBirdWikipediaSummary(summary)) {
      continue;
    }

    const normalizedTitle = normalizeWikipediaLookupValue(summary.title ?? match.title);

    if (
      normalizedTitle === normalizedName ||
      normalizedTitle.includes(normalizedName) ||
      normalizedName.includes(normalizedTitle)
    ) {
      return {
        pageTitle: summary.title ?? match.title,
        summary,
      };
    }
  }

  for (const match of matches) {
    const summary = await fetchWikipediaSummaryByTitle(match.title);

    if (isBirdWikipediaSummary(summary)) {
      return {
        pageTitle: summary.title ?? match.title,
        summary,
      };
    }
  }

  return { pageTitle: "", summary: null };
}

async function fetchWikipediaPageMetadata(pageTitle) {
  if (!pageTitle) {
    return { wikidataId: "" };
  }

  const url = new URL(WIKIPEDIA_API_URL);
  url.searchParams.set("action", "query");
  url.searchParams.set("prop", "pageprops");
  url.searchParams.set("titles", pageTitle);
  url.searchParams.set("format", "json");
  url.searchParams.set("origin", "*");

  const response = await fetchWithTimeout(url, {
    next: {
      revalidate: 86400,
    },
  });

  if (!response?.ok) {
    return { wikidataId: "" };
  }

  const payload = await response.json();
  const page = Object.values(payload.query?.pages ?? {})[0];

  return {
    wikidataId: page?.pageprops?.wikibase_item ?? "",
  };
}

async function fetchWikidataLabels(ids) {
  if (!ids.length) {
    return {};
  }

  const url = new URL(WIKIDATA_API_URL);
  url.searchParams.set("action", "wbgetentities");
  url.searchParams.set("ids", ids.join("|"));
  url.searchParams.set("languages", "en");
  url.searchParams.set("props", "labels");
  url.searchParams.set("format", "json");
  url.searchParams.set("origin", "*");

  const response = await fetchWithTimeout(url, {
    next: {
      revalidate: 86400,
    },
  });

  if (!response?.ok) {
    return {};
  }

  const payload = await response.json();

  return Object.fromEntries(
    Object.entries(payload.entities ?? {}).map(([id, entity]) => [
      id,
      entity.labels?.en?.value ?? id,
    ]),
  );
}

function getWikidataClaimValue(entity, property) {
  const claim = entity?.claims?.[property]?.[0];
  return claim?.mainsnak?.datavalue?.value ?? null;
}

async function fetchWikidataEntity(wikidataId) {
  if (!wikidataId) {
    return null;
  }

  const entityUrl = new URL(WIKIDATA_API_URL);
  entityUrl.searchParams.set("action", "wbgetentities");
  entityUrl.searchParams.set("ids", wikidataId);
  entityUrl.searchParams.set("languages", "en");
  entityUrl.searchParams.set("format", "json");
  entityUrl.searchParams.set("origin", "*");

  const response = await fetchWithTimeout(entityUrl, {
    next: {
      revalidate: 86400,
    },
  });

  if (!response?.ok) {
    return null;
  }

  const payload = await response.json();
  return payload.entities?.[wikidataId] ?? null;
}

async function fetchWikipediaAudio(pageTitle) {
  if (!pageTitle) {
    return null;
  }

  const url = new URL(WIKIPEDIA_API_URL);
  url.searchParams.set("action", "parse");
  url.searchParams.set("page", pageTitle);
  url.searchParams.set("prop", "text");
  url.searchParams.set("formatversion", "2");
  url.searchParams.set("format", "json");
  url.searchParams.set("origin", "*");

  const response = await fetchWithTimeout(url, {
    next: {
      revalidate: 86400,
    },
  });

  if (!response?.ok) {
    return null;
  }

  const payload = await response.json();
  const html = payload.parse?.text ?? "";
  const match = html.match(
    /(https?:)?\/\/upload\.wikimedia\.org\/[^"' )]+\.(?:ogg|oga|wav|mp3)/i,
  );

  if (!match) {
    return null;
  }

  const audioUrl = decodeHtmlEntities(match[0].startsWith("//") ? `https:${match[0]}` : match[0]);

  return {
    audioUrl,
    assetUrl: buildWikipediaPageUrl(pageTitle),
    recordist: "Wikipedia Commons",
    mimeType: audioUrl.endsWith(".mp3")
      ? "audio/mpeg"
      : audioUrl.endsWith(".wav")
        ? "audio/wav"
        : "audio/ogg",
  };
}

async function fetchWikidataStructuredInfo(wikidataId) {
  if (!wikidataId) {
    return {};
  }

  const entity = await fetchWikidataEntity(wikidataId);

  if (!entity) {
    return {};
  }

  const scientificName = getWikidataClaimValue(entity, "P225");
  const taxonRank = getWikidataClaimValue(entity, "P105");
  const parentTaxon = getWikidataClaimValue(entity, "P171");
  const namedAfter = getWikidataClaimValue(entity, "P138");
  const conservationStatus = getWikidataClaimValue(entity, "P141");
  const labelIds = [taxonRank?.id, parentTaxon?.id, namedAfter?.id, conservationStatus?.id].filter(Boolean);
  const labels = await fetchWikidataLabels(labelIds);
  const classification = {};

  let currentEntity = entity;
  let currentRank = taxonRank?.id ? labels[taxonRank.id] ?? "" : "";
  let hops = 0;

  while (currentEntity && hops < 12) {
    const currentScientificName = getWikidataClaimValue(currentEntity, "P225");
    const currentLabel = currentEntity.labels?.en?.value ?? "";
    const normalizedRank = currentRank.toLowerCase();

    if (
      normalizedRank === "species" ||
      normalizedRank === "genus" ||
      normalizedRank === "family" ||
      normalizedRank === "order" ||
      normalizedRank === "class" ||
      normalizedRank === "phylum" ||
      normalizedRank === "kingdom"
    ) {
      classification[normalizedRank] = currentScientificName || currentLabel;
    }

    const nextParent = getWikidataClaimValue(currentEntity, "P171");

    if (!nextParent?.id) {
      break;
    }

    currentEntity = await fetchWikidataEntity(nextParent.id);

    if (!currentEntity) {
      break;
    }

    const nextRankValue = getWikidataClaimValue(currentEntity, "P105");
    const nextRankLabels = await fetchWikidataLabels(
      [nextRankValue?.id].filter(Boolean),
    );
    currentRank = nextRankValue?.id ? nextRankLabels[nextRankValue.id] ?? "" : "";
    hops += 1;
  }

  return {
    scientificName: typeof scientificName === "string" ? scientificName : "",
    taxonRank: taxonRank?.id ? labels[taxonRank.id] ?? "" : "",
    parentTaxon: parentTaxon?.id ? labels[parentTaxon.id] ?? "" : "",
    namedAfter: namedAfter?.id ? labels[namedAfter.id] ?? "" : "",
    conservationStatus: conservationStatus?.id
      ? labels[conservationStatus.id] ?? ""
      : "",
    classification,
  };
}

async function fetchWikipediaInfo(name, options = {}) {
  const { includeSections = false } = options;
  const resolved = await resolveWikipediaBirdPage(name);
  const pageTitle = resolved.pageTitle;

  if (!pageTitle) {
    return {
      apiName: name,
      summary: "",
      description: "",
      imageUrl: "",
      images: [],
      wikipediaUrl: "",
      pageTitle: "",
      structured: {},
      sections: [],
    };
  }

  const pageMetadata = await fetchWikipediaPageMetadata(pageTitle);
  const structured = await fetchWikidataStructuredInfo(pageMetadata.wikidataId);
  const wikipediaAudio = await fetchWikipediaAudio(pageTitle);
  const sections = includeSections ? await fetchWikipediaSections(pageTitle) : [];
  const payload = resolved.summary ?? (await fetchWikipediaSummaryByTitle(pageTitle));

  if (!payload) {
    return {
      apiName: name,
      summary: "",
      description: "",
      imageUrl: "",
      images: [],
      wikipediaUrl: buildWikipediaPageUrl(pageTitle),
      pageTitle,
      structured,
      wikipediaAudio,
      sections,
    };
  }
  const imageUrl =
    payload.originalimage?.source ?? payload.thumbnail?.source ?? "";

  return {
    apiName: payload.title ?? name,
    sciName: "",
    family: "",
    order: "",
    status: "",
    region: [],
    wingspan: "",
    length: "",
    summary: payload.extract ?? "",
    description: payload.description ?? "",
    imageUrl,
    images: imageUrl ? [imageUrl] : [],
    wikipediaUrl:
      payload.content_urls?.desktop?.page ?? buildWikipediaPageUrl(pageTitle),
    pageTitle,
    structured,
    wikipediaAudio,
    sections,
  };
}

function applyBirdImageOverride(bird, api) {
  return {
    ...api,
    imageUrl: bird.imageUrl || api?.imageUrl || "",
    imagePosition: bird.imagePosition || api?.imagePosition || "center",
    images: bird.imageUrl ? [bird.imageUrl] : api?.images ?? [],
  };
}

function buildBirdLibrary(blurb, api) {
  return {
    headline: api?.description || "Bird note",
    summary: blurb.description || blurb.notes || api?.summary || "",
    referenceUrl: api?.wikipediaUrl || "",
  };
}

export function getAllBooks(options = {}) {
  const { category, author, sort = "title" } = options;

  const books = getMarkdownFiles(BOOKS_DIRECTORY)
    .map((file) => getMarkdownEntry(BOOKS_DIRECTORY, file))
    .map(normalizeBook)
    .filter((book) => {
      const matchesCategory = category
        ? book.categories.includes(category)
        : true;
      const matchesAuthor = author ? book.authors.includes(author) : true;

      return matchesCategory && matchesAuthor;
    });

  return sort === "publishDate" ? sortByPublishDate(books) : sortByTitle(books);
}

export async function getBookBySlug(slug) {
  const entry = findMarkdownEntryBySlug(BOOKS_DIRECTORY, slug);

  if (!entry) {
    return null;
  }

  const book = normalizeBook(entry);

  return {
    ...book,
    contentHtml: await renderMarkdown(book.content),
  };
}

export function getAllWritings(options = {}) {
  const { tag, series, status } = options;

  const writings = getMarkdownFiles(WRITINGS_DIRECTORY)
    .map((file) => getMarkdownEntry(WRITINGS_DIRECTORY, file))
    .map(normalizeWriting)
    .filter((writing) => {
      const matchesTag = tag ? writing.tags.includes(tag) : true;
      const matchesSeries = series ? writing.series === series : true;
      const matchesStatus = status ? writing.status === status : true;

      return matchesTag && matchesSeries && matchesStatus;
    });

  return sortByDateThenTitle(writings);
}

export async function getAllFitnessActivities() {
  const result = await getFitnessActivitiesWithSource();
  return result.activities;
}

export async function getFitnessOverview() {
  const { activities, source, athleteName } = await getFitnessActivitiesWithSource();
  const today = startOfDay(new Date());
  const dayMap = new Map();
  const weeklyCutoff = startOfDay(addDays(today, -6));
  const monthlyCutoff = startOfDay(addDays(today, -29));

  for (const activity of activities) {
    if (!activity.activityDate) {
      continue;
    }

    const bucket = dayMap.get(activity.activityDate) ?? {
      date: activity.activityDate,
      count: 0,
      score: 0,
      durationMinutes: 0,
    };

    bucket.count += 1;
    bucket.score += activity.score;
    bucket.durationMinutes += activity.durationMinutes;
    dayMap.set(activity.activityDate, bucket);
  }

  const activeDayKeys = Array.from(dayMap.keys()).sort();
  let longestStreak = 0;
  let runningStreak = 0;
  let previousDate = null;

  for (const key of activeDayKeys) {
    const currentDate = startOfDay(key);

    if (previousDate && toDateKey(addDays(previousDate, 1)) === key) {
      runningStreak += 1;
    } else {
      runningStreak = 1;
    }

    longestStreak = Math.max(longestStreak, runningStreak);
    previousDate = currentDate;
  }

  const todayKey = toDateKey(today);
  const yesterdayKey = toDateKey(addDays(today, -1));
  let currentStreak = 0;

  if (dayMap.has(todayKey) || dayMap.has(yesterdayKey)) {
    let streakCursor = dayMap.has(todayKey) ? todayKey : yesterdayKey;

    while (dayMap.has(streakCursor)) {
      currentStreak += 1;
      streakCursor = toDateKey(addDays(streakCursor, -1));
    }
  }

  const breakdownMap = new Map();

  for (const activity of activities) {
    const current = breakdownMap.get(activity.type) ?? {
      type: activity.type,
      count: 0,
      durationMinutes: 0,
      distanceKm: 0,
    };

    current.count += 1;
    current.durationMinutes += activity.durationMinutes;
    current.distanceKm += activity.distanceKm;
    breakdownMap.set(activity.type, current);
  }

  const breakdown = Array.from(breakdownMap.values()).sort(
    (firstItem, secondItem) => secondItem.durationMinutes - firstItem.durationMinutes,
  );

  const weeklyActivities = activities.filter((activity) => {
    if (!activity.activityDate) {
      return false;
    }

    return startOfDay(activity.activityDate) >= weeklyCutoff;
  });

  const monthlyActivities = activities.filter((activity) => {
    if (!activity.activityDate) {
      return false;
    }

    return startOfDay(activity.activityDate) >= monthlyCutoff;
  });

  const weeklyActiveDays = new Set(
    weeklyActivities.map((activity) => activity.activityDate).filter(Boolean),
  ).size;
  const monthlyActiveDays = new Set(
    monthlyActivities.map((activity) => activity.activityDate).filter(Boolean),
  ).size;

  return {
    activities,
    source,
    athleteName,
    stats: {
      totalActivities: activities.length,
      activeDays: activeDayKeys.length,
      currentStreak,
      longestStreak,
      totalDurationMinutes: activities.reduce(
        (total, activity) => total + activity.durationMinutes,
        0,
      ),
      totalDistanceKm: activities.reduce(
        (total, activity) => total + activity.distanceKm,
        0,
      ),
      weekly: {
        activities: weeklyActivities.length,
        activeDays: weeklyActiveDays,
        durationMinutes: weeklyActivities.reduce(
          (total, activity) => total + activity.durationMinutes,
          0,
        ),
        distanceKm: weeklyActivities.reduce(
          (total, activity) => total + activity.distanceKm,
          0,
        ),
      },
      monthly: {
        activities: monthlyActivities.length,
        activeDays: monthlyActiveDays,
        durationMinutes: monthlyActivities.reduce(
          (total, activity) => total + activity.durationMinutes,
          0,
        ),
        distanceKm: monthlyActivities.reduce(
          (total, activity) => total + activity.distanceKm,
          0,
        ),
      },
    },
    heatmap: buildFitnessHeatmap(dayMap, today),
    breakdown,
    recentActivities: activities.slice(0, 6),
  };
}

export async function getStravaConnectionState() {
  if (!hasStravaConfig()) {
    return {
      canConnect: false,
      connected: false,
      athleteName: "",
    };
  }

  const cookieStore = await cookies();
  const cookieRefreshToken = cookieStore.get("strava_refresh_token")?.value ?? "";
  const cookieAthleteName = cookieStore.get("strava_athlete_name")?.value ?? "";
  const persistedSession = readJsonFile(STRAVA_SESSION_FILE);
  const persistedRefreshToken = persistedSession?.refreshToken ?? "";
  const persistedAthleteName = persistedSession?.athleteName ?? "";
  const connected =
    Boolean(cookieRefreshToken && cookieAthleteName) ||
    Boolean(persistedRefreshToken && persistedAthleteName);

  return {
    canConnect: true,
    connected,
    athleteName: cookieAthleteName || persistedAthleteName || "",
    connectedViaCookie: Boolean(cookieRefreshToken),
  };
}

export async function getWritingBySlug(slug) {
  const entry = findMarkdownEntryBySlug(WRITINGS_DIRECTORY, slug);

  if (!entry) {
    return null;
  }

  const writing = normalizeWriting(entry);

  return {
    ...writing,
    contentHtml: await renderMarkdown(writing.content),
  };
}

export function getAllWritingSlugs() {
  return getMarkdownFiles(WRITINGS_DIRECTORY).map((file) =>
    slugify(file.replace(/\.md$/, "")),
  );
}

export function getWritingTaxonomy() {
  const writings = getAllWritings();
  const tags = new Set();
  const series = new Set();
  const statuses = new Set();

  for (const writing of writings) {
    writing.tags.forEach((tag) => tags.add(tag));

    if (writing.series) {
      series.add(writing.series);
    }

    if (writing.status) {
      statuses.add(writing.status);
    }
  }

  return {
    tags: Array.from(tags).sort((a, b) => a.localeCompare(b)),
    series: Array.from(series).sort((a, b) => a.localeCompare(b)),
    statuses: Array.from(statuses).sort((a, b) => a.localeCompare(b)),
  };
}

export function getAllBookSlugs() {
  return getMarkdownFiles(BOOKS_DIRECTORY).map((file) =>
    slugify(file.replace(/\.md$/, "")),
  );
}

export function getAllTags() {
  const tags = new Map();

  for (const book of getAllBooks()) {
    for (const category of book.categories) {
      tags.set(slugify(category), category);
    }
  }

  return Array.from(tags, ([slug, label]) => ({ slug, label })).sort((a, b) =>
    a.label.localeCompare(b.label),
  );
}

export function getBooksByTag(tagSlug) {
  return getAllBooks().filter((book) =>
    book.categories.some((category) => slugify(category) === tagSlug),
  );
}

export async function getAllPeople() {
  return sortByTitle((await getMergedPeopleEntries()).map(normalizePerson));
}

export function getAllOpenStartups() {
  return sortByTitle(
    getMarkdownFiles(OPEN_STARTUPS_DIRECTORY)
      .map((file) => getMarkdownEntry(OPEN_STARTUPS_DIRECTORY, file))
      .map(normalizeExternalResource),
  );
}

export function getAllCompanyHandbooks() {
  return sortByTitle(
    getMarkdownFiles(COMPANY_HANDBOOKS_DIRECTORY)
      .map((file) => getMarkdownEntry(COMPANY_HANDBOOKS_DIRECTORY, file))
      .map(normalizeExternalResource),
  );
}

export async function getPersonBySlug(slug) {
  const entry = (await getMergedPeopleEntries()).find((person) => person.slug === slug) ?? null;

  if (!entry) {
    return null;
  }

  const person = normalizePerson(entry);

  return {
    ...person,
    contentHtml: await renderMarkdown(person.content),
  };
}

export async function getAllPersonSlugs() {
  return (await getMergedPeopleEntries()).map((entry) => entry.slug);
}

export function getAllSongs() {
  return getInstrumentDirectories().flatMap((instrument) => {
    const directory = path.join(INSTRUMENTS_DIRECTORY, instrument);

    return sortByTitle(
      getMarkdownFiles(directory).map((file) =>
        normalizeSong(getMarkdownEntry(directory, file), instrument),
      ),
    );
  });
}

export function getSongsByInstrument(instrument) {
  const directory = path.join(INSTRUMENTS_DIRECTORY, instrument);

  return sortByTitle(
    getMarkdownFiles(directory).map((file) =>
      normalizeSong(getMarkdownEntry(directory, file), instrument),
    ),
  );
}

export function getAllSongParams() {
  return getInstrumentDirectories().flatMap((instrument) =>
    getMarkdownFiles(path.join(INSTRUMENTS_DIRECTORY, instrument)).map((file) => ({
      instrument,
      slug: slugify(file.replace(/\.md$/, "")),
    })),
  );
}

export async function getSongBySlug(instrument, slug) {
  const directory = path.join(INSTRUMENTS_DIRECTORY, instrument);
  const entry = findMarkdownEntryBySlug(directory, slug);

  if (!entry) {
    return null;
  }

  const song = normalizeSong(entry, instrument);

  return {
    ...song,
    contentHtml: await renderMarkdown(song.content),
  };
}

export function getInstrumentSummary() {
  return getInstrumentDirectories().map((instrument) => {
    const songs = getSongsByInstrument(instrument);

    return {
      instrument,
      label: getInstrumentLabel(instrument),
      description:
        instrument === "piano"
          ? "A keyboard-friendly song library with a playable piano on the detail pages."
          : instrument === "drums"
            ? "Practice songs and patterns while you learn rhythm and coordination."
            : "Melodies, breath phrasing, and personal performance notes.",
      songs,
    };
  });
}

export async function getAllBirds() {
  const birds = getMarkdownFiles(BIRDS_DIRECTORY).map((file) =>
    normalizeBird(getMarkdownEntry(BIRDS_DIRECTORY, file)),
  );

  const enrichedBirds = await Promise.all(
    birds.map(async (bird) => {
      let api = await fetchWikipediaInfo(bird.name);
      const macaulayAudio = await fetchBirdAudio(bird.name, {
        speciesCode: bird.speciesCode,
        macaulayAssetId: bird.macaulayAssetId,
      });
      const audio = macaulayAudio ?? api?.wikipediaAudio ?? null;

      api = applyBirdImageOverride(bird, api);

      return {
        ...bird,
        library: buildBirdLibrary(bird, api),
        api,
        audio,
      };
    }),
  );

  return sortByTitle(enrichedBirds);
}

export async function getBirdBySlug(slug) {
  const entry = findMarkdownEntryBySlug(BIRDS_DIRECTORY, slug);

  if (!entry) {
    return null;
  }

  const bird = normalizeBird(entry);
  let api = await fetchWikipediaInfo(bird.name, { includeSections: true });
  const macaulayAudio = await fetchBirdAudio(bird.name, {
    speciesCode: bird.speciesCode,
    macaulayAssetId: bird.macaulayAssetId,
  });
  const audio = macaulayAudio ?? api?.wikipediaAudio ?? null;

  api = applyBirdImageOverride(bird, api);

  return {
    ...bird,
    library: buildBirdLibrary(bird, api),
    api,
    audio,
    contentHtml: await renderMarkdown(bird.content),
  };
}

export async function getBirdPreviewByName(name) {
  if (!name?.trim()) {
    return null;
  }

  let api = await fetchWikipediaInfo(name, { includeSections: true });
  api = applyBirdImageOverride(
    {
      imageUrl: "",
      imagePosition: "",
    },
    api,
  );

  return {
    name: api.apiName || name,
    imageUrl: api.imageUrl || "",
    description: api.description || "",
    summary: api.summary || "",
    scientificName: api.structured?.scientificName || "",
    wikipediaUrl: api.wikipediaUrl || "",
    content: api.summary || "",
  };
}

export async function searchBirdPreviewCandidates(query) {
  const normalizedQuery = query?.trim();

  if (!normalizedQuery) {
    return [];
  }

  const candidateTitles = Array.from(
    new Set([
      ...getWikipediaTitleCandidates(normalizedQuery),
      ...(await searchWikipediaTitles(normalizedQuery, 10)),
    ]),
  );

  const results = [];

  for (const title of candidateTitles) {
    const summary = await fetchWikipediaSummaryByTitle(title);

    if (!isBirdWikipediaSummary(summary)) {
      continue;
    }

    const preview = await getBirdPreviewByName(summary.title ?? title);

    if (!preview) {
      continue;
    }

    results.push(preview);

    if (results.length >= 8) {
      break;
    }
  }

  return results;
}

export function getAllBirdSlugs() {
  return getMarkdownFiles(BIRDS_DIRECTORY).map((file) =>
    slugify(file.replace(/\.md$/, "")),
  );
}

export async function getAllOssFriends() {
  const response = await fetch("https://formbricks.com/api/oss-friends", {
    next: {
      revalidate: 86400,
    },
  });

  if (!response.ok) {
    throw new Error(`Failed to fetch OSS friends: ${response.status}`);
  }

  const payload = await response.json();
  const friends = payload.data ?? [];

  return sortByTitle(
    friends.map((friend) => ({
      ...friend,
      title: friend.name,
      faviconUrl: getFaviconUrl(friend.href),
      hostname: getHostname(friend.href),
    })),
  );
}

export function formatDate(value) {
  if (!value) {
    return "Unknown date";
  }

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "Unknown date";
  }

  return new Intl.DateTimeFormat("en", {
    year: "numeric",
    month: "long",
    day: "numeric",
  }).format(date);
}
