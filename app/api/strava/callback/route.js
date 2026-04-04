import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import fs from "node:fs";
import path from "node:path";
import { getFirebaseSessionUser } from "@/lib/content";

const STRAVA_SESSION_FILE = path.join(process.cwd(), ".data", "strava-session.json");
const TEN_YEARS_IN_SECONDS = 60 * 60 * 24 * 365 * 10;

function persistStravaSession(value) {
  fs.mkdirSync(path.dirname(STRAVA_SESSION_FILE), { recursive: true });
  fs.writeFileSync(STRAVA_SESSION_FILE, JSON.stringify(value, null, 2));
}

export async function GET(request) {
  const currentUser = await getFirebaseSessionUser();
  const requestUrl = new URL(request.url);
  const code = requestUrl.searchParams.get("code");
  const state = requestUrl.searchParams.get("state");
  const error = requestUrl.searchParams.get("error");
  const cookieStore = await cookies();
  const savedState = cookieStore.get("strava_oauth_state")?.value ?? "";

  if (!currentUser?.isAdmin) {
    return NextResponse.redirect(new URL("/dashboard?strava=unauthorized", request.url));
  }

  if (error) {
    return NextResponse.redirect(new URL(`/dashboard?strava=${error}`, request.url));
  }

  if (!code || !state || !savedState || state !== savedState) {
    return NextResponse.redirect(new URL("/dashboard?strava=invalid-state", request.url));
  }

  const response = await fetch("https://www.strava.com/oauth/token", {
    method: "POST",
    headers: {
      "content-type": "application/json",
    },
    body: JSON.stringify({
      client_id: process.env.STRAVA_CLIENT_ID,
      client_secret: process.env.STRAVA_CLIENT_SECRET,
      code,
      grant_type: "authorization_code",
    }),
  });

  if (!response.ok) {
    return NextResponse.redirect(new URL("/dashboard?strava=token-error", request.url));
  }

  const payload = await response.json();
  const allowedAthleteId = process.env.STRAVA_ALLOWED_ATHLETE_ID?.trim() ?? "";
  const athleteId = payload?.athlete?.id ? String(payload.athlete.id) : "";

  if (allowedAthleteId && athleteId && athleteId !== allowedAthleteId) {
    cookieStore.delete("strava_oauth_state");
    return NextResponse.redirect(new URL("/dashboard?strava=wrong-athlete", request.url));
  }

  const athleteName = [payload.athlete?.firstname, payload.athlete?.lastname]
    .filter(Boolean)
    .join(" ");

  persistStravaSession({
    refreshToken: payload.refresh_token,
    athleteName,
    athleteId,
  });

  cookieStore.set("strava_refresh_token", payload.refresh_token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: TEN_YEARS_IN_SECONDS,
  });
  cookieStore.set("strava_athlete_name", athleteName, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: TEN_YEARS_IN_SECONDS,
  });
  cookieStore.set("strava_athlete_id", athleteId, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: TEN_YEARS_IN_SECONDS,
  });
  cookieStore.delete("strava_oauth_state");

  const redirectTarget = new URL("/dashboard?strava=connected", request.nextUrl.origin);
  return NextResponse.redirect(redirectTarget);
}
