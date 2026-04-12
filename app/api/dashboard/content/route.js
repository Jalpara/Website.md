import { NextResponse } from "next/server";
import {
  createDashboardEntry,
  deleteDashboardEntry,
  getDashboardCollections,
  getDashboardEntry,
  getDashboardOverview,
  requireDashboardAdmin,
  updateDashboardEntry,
} from "@/lib/dashboard";

export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const collection = searchParams.get("collection");
  const slug = searchParams.get("slug");

  try {
    await requireDashboardAdmin();

    if (collection && slug) {
      return NextResponse.json({
        entry: await getDashboardEntry(collection, slug),
      });
    }

    const overview = await getDashboardOverview();

    return NextResponse.json({
      collections: await getDashboardCollections(),
      strava: overview.strava,
    });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to load content." },
      { status: 400 },
    );
  }
}

export async function POST(request) {
  try {
    await requireDashboardAdmin();
    const body = await request.json();
    const entry = await createDashboardEntry({
      collectionKey: body?.collection,
      fileName: body?.fileName,
      frontmatterText: body?.frontmatterText,
      body: body?.body,
    });

    return NextResponse.json({ entry });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to create entry." },
      { status: 400 },
    );
  }
}

export async function PATCH(request) {
  try {
    await requireDashboardAdmin();
    const body = await request.json();
    const entry = await updateDashboardEntry({
      collectionKey: body?.collection,
      slug: body?.slug,
      fileName: body?.fileName,
      frontmatterText: body?.frontmatterText,
      body: body?.body,
    });

    return NextResponse.json({ entry });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to update entry." },
      { status: 400 },
    );
  }
}

export async function DELETE(request) {
  try {
    await requireDashboardAdmin();
    const body = await request.json();
    await deleteDashboardEntry({
      collectionKey: body?.collection,
      slug: body?.slug,
    });

    return NextResponse.json({ ok: true });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to delete entry." },
      { status: 400 },
    );
  }
}
