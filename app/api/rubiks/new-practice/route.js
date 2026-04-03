import { NextResponse } from "next/server";
import fs from "node:fs";
import path from "node:path";
import { getFirebaseSessionUser } from "@/lib/content";

function formatRubiksDateTitle(value) {
  const date = new Date(value);
  date.setHours(0, 0, 0, 0);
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

function formatSolveForFrontmatter(milliseconds) {
  const totalCentiseconds = Math.max(0, Math.round(milliseconds / 10));
  const minutes = Math.floor(totalCentiseconds / 6000);
  const seconds = Math.floor((totalCentiseconds % 6000) / 100);
  const centiseconds = totalCentiseconds % 100;

  return `${minutes}:${String(seconds).padStart(2, "0")}:${String(centiseconds).padStart(2, "0")}`;
}

export async function POST(request) {
  const currentUser = await getFirebaseSessionUser();
  const body = await request.json().catch(() => null);
  const elapsedMs = Number(body?.elapsedMs);

  if (!currentUser?.isOwner) {
    return NextResponse.json(
      { error: "Only the owner account can create personal practice notes." },
      { status: 403 },
    );
  }

  if (!Number.isFinite(elapsedMs) || elapsedMs <= 0) {
    return NextResponse.json(
      { error: "A valid elapsedMs value is required." },
      { status: 400 },
    );
  }

  const practiceDirectory = path.join(process.cwd(), "content", "rubiks", "Practice");
  fs.mkdirSync(practiceDirectory, { recursive: true });

  const existingFiles = fs
    .readdirSync(practiceDirectory)
    .filter((file) => file.endsWith(".md"));
  const nextNumber =
    existingFiles.reduce((highest, file) => {
      const match = file.match(/Practice \((\d+)\)/);
      return Math.max(highest, match ? Number(match[1]) : 0);
    }, 0) + 1;

  const dateLabel = formatRubiksDateTitle(new Date());
  const fileName = `Practice (${nextNumber}) - ${dateLabel}.md`;
  const fullPath = path.join(practiceDirectory, fileName);
  const solveTime = formatSolveForFrontmatter(elapsedMs);

  if (!fs.existsSync(fullPath)) {
    fs.writeFileSync(
      fullPath,
      `---
Date: ${dateLabel}
Time( Mins ): ${solveTime}
Base: "[[Rubiks_Practice.base]]"
---

# Notes

`,
    );
  }

  return NextResponse.json({
    ok: true,
    fileName,
    solveTime,
  });
}
