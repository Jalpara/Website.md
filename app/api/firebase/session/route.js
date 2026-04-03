import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import {
  getFirebaseAdminAuth,
  hasFirebaseAdminConfig,
} from "@/lib/firebase-admin";

export async function POST(request) {
  if (!hasFirebaseAdminConfig()) {
    return NextResponse.json(
      { error: "Firebase admin is not configured." },
      { status: 500 },
    );
  }

  const body = await request.json().catch(() => null);
  const idToken = body?.idToken;

  if (typeof idToken !== "string" || !idToken) {
    return NextResponse.json(
      { error: "A Firebase ID token is required." },
      { status: 400 },
    );
  }

  const decodedToken = await getFirebaseAdminAuth().verifyIdToken(idToken);
  const cookieStore = await cookies();

  cookieStore.set("firebase_id_token", idToken, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  });

  return NextResponse.json({
    ok: true,
    uid: decodedToken.uid,
    email: decodedToken.email ?? "",
    name: decodedToken.name ?? "",
  });
}

export async function DELETE() {
  const cookieStore = await cookies();
  cookieStore.delete("firebase_id_token");
  return NextResponse.json({ ok: true });
}
