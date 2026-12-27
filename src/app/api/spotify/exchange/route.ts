import { NextResponse } from "next/server";
import {
  exchangeCodeForTokens,
  fetchSpotifyListening,
  saveSpotifyRefreshTokenToEnv,
  SPOTIFY_HTTPS_CALLBACK_URI,
  writeSpotifySnapshot,
} from "@/lib/spotify";

function extractAuthCode(input: string): string | null {
  const trimmed = input.trim();
  if (!trimmed) return null;
  if (trimmed.includes("code=")) {
    try {
      const url = new URL(trimmed.startsWith("http") ? trimmed : `https://example.com/?${trimmed.replace(/^\?/, "")}`);
      return url.searchParams.get("code");
    } catch {
      const match = trimmed.match(/[?&]code=([^&]+)/);
      return match ? decodeURIComponent(match[1]) : null;
    }
  }
  return trimmed;
}

/**
 * Dev-only helper: exchanges an authorization code (or pasted HTTPS callback URL)
 * for a refresh token, saves SPOTIFY_REFRESH_TOKEN into `.env`, and immediately
 * fetches your real Top 5 tracks + Top Artist into `src/data/spotify.json`.
 */
export async function POST(request: Request) {
  if (process.env.NODE_ENV !== "development") {
    return NextResponse.json({ error: "Only available in local development" }, { status: 403 });
  }

  try {
    const body = (await request.json()) as { codeOrUrl?: string; redirectUri?: string };
    const code = extractAuthCode(body.codeOrUrl ?? "");
    const redirectUri = (
      body.redirectUri ||
      SPOTIFY_HTTPS_CALLBACK_URI ||
      "https://jakeadler.dev/api/spotify/callback"
    ).trim();

    if (!code) {
      return NextResponse.json(
        { error: "Paste the full redirected URL (with ?code=...) or the code value." },
        { status: 400 },
      );
    }

    const tokens = await exchangeCodeForTokens(code, redirectUri);
    if (!tokens.refresh_token) {
      return NextResponse.json(
        { error: "Spotify did not return a refresh token. Revoke the app in your Spotify account settings and try again." },
        { status: 400 },
      );
    }

    const savedToEnv = await saveSpotifyRefreshTokenToEnv(tokens.refresh_token);
    const snapshot = await fetchSpotifyListening();
    await writeSpotifySnapshot(snapshot);

    return NextResponse.json({
      ok: true,
      savedToEnv,
      refreshToken: tokens.refresh_token,
      snapshot,
    });
  } catch (e) {
    const message = e instanceof Error ? e.message : "Spotify token exchange failed";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
