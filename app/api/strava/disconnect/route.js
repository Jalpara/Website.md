import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import fs from "node:fs";
import path from "node:path";

const STRAVA_SESSION_FILE = path.join(process.cwd(), ".data", "strava-session.json");

export async function GET(request) {
  const cookieStore = await cookies();
  cookieStore.delete("strava_refresh_token");
  cookieStore.delete("strava_athlete_name");
  cookieStore.delete("strava_oauth_state");

  if (fs.existsSync(STRAVA_SESSION_FILE)) {
    fs.unlinkSync(STRAVA_SESSION_FILE);
  }

  return NextResponse.redirect(new URL("/fitness?strava=disconnected", request.url));
}
