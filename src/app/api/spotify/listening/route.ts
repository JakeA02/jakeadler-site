import { NextResponse } from "next/server";
import { resolveSpotifyListening } from "@/lib/spotify";
import type { SpotifyListeningSnapshot } from "@/lib/spotify-types";
import fallback from "@/data/spotify.json";

export async function GET() {
  try {
    const { snapshot, fromCache } = await resolveSpotifyListening();
    return NextResponse.json({
      ...snapshot,
      meta: { fromCache, ok: true as const },
    });
  } catch {
    const stale = fallback as SpotifyListeningSnapshot;
    return NextResponse.json(
      {
        ...stale,
        meta: { fromCache: true, ok: false as const },
      },
      { status: 200 },
    );
  }
}