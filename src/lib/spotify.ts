import fs from "node:fs/promises";
import path from "node:path";
import type { SpotifyListeningSnapshot } from "@/lib/spotify-types";

export const SPOTIFY_CACHE_TTL_MS = 7 * 24 * 60 * 60 * 1000;

const DATA_PATH = path.join(process.cwd(), "src/data/spotify.json");
const ENV_PATH = path.join(process.cwd(), ".env");

export function spotifyEnv(key: string, legacyKey?: string) {
  return process.env[key] ?? (legacyKey ? process.env[legacyKey] : undefined);
}

/** Spotify loopback redirects must use an explicit IP — `localhost` is not allowed. */
export const SPOTIFY_LOOPBACK_CALLBACK_PATH = "/api/spotify/callback";
export const SPOTIFY_HTTPS_CALLBACK_URI = "https://jakeadler.dev/api/spotify/callback";

export function spotifyLoopbackRedirectUri(port = 3000) {
  return `http://127.0.0.1:${port}${SPOTIFY_LOOPBACK_CALLBACK_PATH}`;
}

/**
 * Dev helper: writes SPOTIFY_REFRESH_TOKEN into `.env` and updates process.env
 * so the running dev server can fetch Spotify immediately without restarting.
 */
export async function saveSpotifyRefreshTokenToEnv(refreshToken: string) {
  process.env.SPOTIFY_REFRESH_TOKEN = refreshToken;
  if (process.env.NODE_ENV !== "development") return false;

  try {
    let content = "";
    try {
      content = await fs.readFile(ENV_PATH, "utf8");
    } catch {
      content = "";
    }
    const line = `SPOTIFY_REFRESH_TOKEN=${refreshToken}`;
    const regex = /^SPOTIFY_REFRESH_TOKEN=.*$/m;
    const next = regex.test(content)
      ? content.replace(regex, line)
      : `${content.replace(/\s*$/, "")}\n${line}\n`;
    await fs.writeFile(ENV_PATH, next, "utf8");
    return true;
  } catch {
    return false;
  }
}

/** Redirect URI used in OAuth authorize + code exchange (must match Spotify Dashboard exactly). */
export function resolveSpotifyRedirectUri(request: Request) {
  const fromEnv = spotifyEnv("SPOTIFY_REDIRECT_URI");
  if (fromEnv) return fromEnv;

  const url = new URL(request.url);
  const host = url.hostname;
  if (host === "localhost" || host === "127.0.0.1" || host === "[::1]") {
    const port = url.port ? Number(url.port) : 3000;
    return spotifyLoopbackRedirectUri(port);
  }

  return `${url.origin}${SPOTIFY_LOOPBACK_CALLBACK_PATH}`;
}

export function getSpotifyClientConfig() {
  const clientId = spotifyEnv("SPOTIFY_CLIENT_ID", "Spotify_Client_ID");
  const clientSecret = spotifyEnv("SPOTIFY_CLIENT_SECRET", "Spotify_Client_Secret");
  const refreshToken = spotifyEnv("SPOTIFY_REFRESH_TOKEN", "Spotify_Refresh_Token");

  return { clientId, clientSecret, refreshToken };
}

function msToDuration(ms: number) {
  const totalSec = Math.floor(ms / 1000);
  const m = Math.floor(totalSec / 60);
  const s = totalSec % 60;
  return `${m}:${String(s).padStart(2, "0")}`;
}

export async function readSpotifySnapshot(): Promise<SpotifyListeningSnapshot | null> {
  try {
    const raw = await fs.readFile(DATA_PATH, "utf8");
    return JSON.parse(raw) as SpotifyListeningSnapshot;
  } catch {
    return null;
  }
}

export async function writeSpotifySnapshot(snapshot: SpotifyListeningSnapshot) {
  try {
    await fs.writeFile(DATA_PATH, `${JSON.stringify(snapshot, null, 2)}\n`, "utf8");
  } catch {
    // Serverless deploys are often read-only; client localStorage still holds the last good payload.
  }
}

export function isSnapshotFresh(snapshot: SpotifyListeningSnapshot) {
  const age = Date.now() - new Date(snapshot.fetchedAt).getTime();
  return age >= 0 && age < SPOTIFY_CACHE_TTL_MS;
}

async function getAccessToken(): Promise<string> {
  const { clientId, clientSecret, refreshToken } = getSpotifyClientConfig();
  if (!clientId || !clientSecret || !refreshToken) {
    throw new Error("Missing Spotify client credentials or refresh token");
  }

  const basic = Buffer.from(`${clientId}:${clientSecret}`).toString("base64");
  const res = await fetch("https://accounts.spotify.com/api/token", {
    method: "POST",
    headers: {
      Authorization: `Basic ${basic}`,
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: new URLSearchParams({
      grant_type: "refresh_token",
      refresh_token: refreshToken,
    }),
    cache: "no-store",
  });

  if (!res.ok) {
    const detail = await res.text().catch(() => "");
    throw new Error(`Spotify token error (${res.status}): ${detail.slice(0, 200)}`);
  }

  const data = (await res.json()) as { access_token: string };
  return data.access_token;
}

async function spotifyGet<T>(accessToken: string, url: string): Promise<T> {
  const res = await fetch(url, {
    headers: { Authorization: `Bearer ${accessToken}` },
    cache: "no-store",
  });
  if (!res.ok) {
    const detail = await res.text().catch(() => "");
    throw new Error(`Spotify API ${res.status}: ${detail.slice(0, 200)}`);
  }
  return res.json() as Promise<T>;
}

type SpotifyTopTracks = {
  items: Array<{
    name: string;
    duration_ms: number;
    external_urls: { spotify: string };
    album: { images: Array<{ url: string }> };
    artists: Array<{ name: string }>;
  }>;
};

type SpotifyTopArtists = {
  items: Array<{
    name: string;
    external_urls: { spotify: string };
    images: Array<{ url: string }>;
  }>;
};

/** Spotify `short_term` ≈ last 4 weeks — closest match to "this week" on repeat. */
export async function fetchSpotifyListening(): Promise<SpotifyListeningSnapshot> {
  const accessToken = await getAccessToken();
  const timeRange = "short_term";

  const [tracksRes, artistsRes] = await Promise.all([
    spotifyGet<SpotifyTopTracks>(
      accessToken,
      `https://api.spotify.com/v1/me/top/tracks?limit=5&time_range=${timeRange}`,
    ),
    spotifyGet<SpotifyTopArtists>(
      accessToken,
      `https://api.spotify.com/v1/me/top/artists?limit=1&time_range=${timeRange}`,
    ),
  ]);

  const artist = artistsRes.items[0];

  return {
    fetchedAt: new Date().toISOString(),
    source: "spotify",
    topArtist: {
      name: artist?.name ?? "—",
      imageUrl: artist?.images[0]?.url ?? null,
      spotifyUrl: artist?.external_urls.spotify ?? null,
    },
    tracks: tracksRes.items.map((t, i) => ({
      rank: i + 1,
      title: t.name,
      artist: t.artists.map((a) => a.name).join(", "),
      duration: msToDuration(t.duration_ms),
      spotifyUrl: t.external_urls.spotify ?? null,
      albumArtUrl: t.album.images[0]?.url ?? null,
    })),
  };
}

export async function resolveSpotifyListening(): Promise<{
  snapshot: SpotifyListeningSnapshot;
  fromCache: boolean;
}> {
  const existing = await readSpotifySnapshot();

  if (existing && isSnapshotFresh(existing) && existing.source === "spotify") {
    return { snapshot: existing, fromCache: true };
  }

  try {
    const fresh = await fetchSpotifyListening();
    await writeSpotifySnapshot(fresh);
    return { snapshot: fresh, fromCache: false };
  } catch {
    if (existing) {
      return { snapshot: existing, fromCache: true };
    }
    throw new Error("Spotify unavailable and no cached snapshot");
  }
}

export async function exchangeCodeForTokens(code: string, redirectUri: string) {
  const { clientId, clientSecret } = getSpotifyClientConfig();
  if (!clientId || !clientSecret) {
    throw new Error("Missing Spotify client ID or secret");
  }

  const basic = Buffer.from(`${clientId}:${clientSecret}`).toString("base64");
  const res = await fetch("https://accounts.spotify.com/api/token", {
    method: "POST",
    headers: {
      Authorization: `Basic ${basic}`,
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: new URLSearchParams({
      grant_type: "authorization_code",
      code,
      redirect_uri: redirectUri,
    }),
    cache: "no-store",
  });

  if (!res.ok) {
    const detail = await res.text().catch(() => "");
    throw new Error(`Spotify code exchange failed (${res.status}): ${detail.slice(0, 300)}`);
  }

  return res.json() as Promise<{
    access_token: string;
    refresh_token?: string;
    expires_in: number;
  }>;
}