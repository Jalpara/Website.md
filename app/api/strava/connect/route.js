import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { getFirebaseSessionUser } from "@/lib/content";

function getBaseUrl(request) {
  const configuredUrl = process.env.APP_URL?.trim();
  return configuredUrl || request.nextUrl.origin;
}

export async function GET(request) {
  const currentUser = await getFirebaseSessionUser();

  if (!currentUser?.isAdmin) {
    return NextResponse.redirect(new URL("/dashboard?strava=unauthorized", request.url));
  }

  if (!process.env.STRAVA_CLIENT_ID || !process.env.STRAVA_CLIENT_SECRET) {
    return NextResponse.redirect(new URL("/dashboard?strava=missing-config", request.url));
  }

  const state = crypto.randomUUID();
  const cookieStore = await cookies();
  cookieStore.set("strava_oauth_state", state, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 10,
  });

  const redirectUri = `${getBaseUrl(request)}/api/strava/callback`;
  const authorizeUrl = new URL("https://www.strava.com/oauth/authorize");
  authorizeUrl.searchParams.set("client_id", process.env.STRAVA_CLIENT_ID);
  authorizeUrl.searchParams.set("response_type", "code");
  authorizeUrl.searchParams.set("approval_prompt", "auto");
  authorizeUrl.searchParams.set("scope", "read,activity:read_all");
  authorizeUrl.searchParams.set("redirect_uri", redirectUri);
  authorizeUrl.searchParams.set("state", state);

  return NextResponse.redirect(authorizeUrl);
}
