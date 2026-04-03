import { NextResponse } from "next/server";
import {
  addRubiksCompetitionSolve,
  getFirebaseSessionUser,
} from "@/lib/content";

export async function POST(request) {
  const currentUser = await getFirebaseSessionUser();

  if (!currentUser) {
    return NextResponse.json(
      { error: "Sign in before submitting a competitive solve." },
      { status: 401 },
    );
  }

  const body = await request.json().catch(() => null);
  const elapsedMs = Number(body?.elapsedMs);

  if (!Number.isFinite(elapsedMs) || elapsedMs <= 0) {
    return NextResponse.json(
      { error: "A valid elapsedMs value is required." },
      { status: 400 },
    );
  }

  const solve = await addRubiksCompetitionSolve({
    elapsedMs,
  });

  if (!solve) {
    return NextResponse.json(
      { error: "Failed to record the competitive solve." },
      { status: 500 },
    );
  }

  return NextResponse.json({
    ok: true,
    solve,
  });
}
