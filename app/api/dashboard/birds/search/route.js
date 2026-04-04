import { NextResponse } from "next/server";
import { requireDashboardAdmin, searchDashboardBirds } from "@/lib/dashboard";

export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const query = searchParams.get("q") ?? "";

  try {
    await requireDashboardAdmin();

    return NextResponse.json({
      results: await searchDashboardBirds(query),
    });
  } catch (error) {
    return NextResponse.json(
      {
        error:
          error instanceof Error ? error.message : "Failed to search for birds.",
      },
      { status: 400 },
    );
  }
}
