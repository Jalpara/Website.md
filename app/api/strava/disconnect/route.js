import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import fs from "node:fs";
import path from "node:path";
import { getFirebaseSessionUser } from "@/lib/content";

const STRAVA_SESSION_FILE = path.join(process.cwd(), ".data", "strava-session.json");

export async function GET(request) {
  const currentUser = await getFirebaseSessionUser();

  if (!currentUser?.isAdmin) {
    return NextResponse.redirect(new URL("/dashboard?strava=unauthorized", request.url));
  }

  const cookieStore = await cookies();
  cookieStore.delete("strava_refresh_token");
  cookieStore.delete("strava_athlete_name");
  cookieStore.delete("strava_athlete_id");
  cookieStore.delete("strava_oauth_state");

  if (fs.existsSync(STRAVA_SESSION_FILE)) {
    fs.unlinkSync(STRAVA_SESSION_FILE);
  }

  return NextResponse.redirect(new URL("/dashboard?strava=disconnected", request.url));
}
