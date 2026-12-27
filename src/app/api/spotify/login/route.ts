import { NextResponse } from "next/server";
import {
  getSpotifyClientConfig,
  resolveSpotifyRedirectUri,
  SPOTIFY_HTTPS_CALLBACK_URI,
} from "@/lib/spotify";

/**
 * One-time helper: authorize this app, then save the refresh token into `.env`.
 * Supports `?mode=https` (uses https://jakeadler.dev/api/spotify/callback) or custom `?redirect_uri=...` in dev.
 */
export function GET(request: Request) {
  const { clientId } = getSpotifyClientConfig();
  if (!clientId) {
    return NextResponse.json({ error: "SPOTIFY_CLIENT_ID is not set" }, { status: 500 });
  }

  const reqUrl = new URL(request.url);
  const mode = reqUrl.searchParams.get("mode");
  const customUri = process.env.NODE_ENV === "development" ? reqUrl.searchParams.get("redirect_uri") : null;

  const httpsFallback = SPOTIFY_HTTPS_CALLBACK_URI ?? "https://jakeadler.dev/api/spotify/callback";
  const redirectUri =
    customUri?.trim() ||
    (mode === "https" ? httpsFallback : resolveSpotifyRedirectUri(request));

  const params = new URLSearchParams({
    client_id: clientId,
    response_type: "code",
    redirect_uri: redirectUri,
    scope: "user-top-read",
    show_dialog: "true",
  });

  return NextResponse.redirect(`https://accounts.spotify.com/authorize?${params.toString()}`);
}
