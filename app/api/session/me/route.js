import { NextResponse } from "next/server";
import { getFirebaseSessionUser } from "@/lib/content";

export async function GET() {
  const currentUser = await getFirebaseSessionUser();

  return NextResponse.json({
    user: currentUser,
  });
}
