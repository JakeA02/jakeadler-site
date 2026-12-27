import {
  exchangeCodeForTokens,
  fetchSpotifyListening,
  resolveSpotifyRedirectUri,
  saveSpotifyRefreshTokenToEnv,
  writeSpotifySnapshot,
} from "@/lib/spotify";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const code = searchParams.get("code");
  const err = searchParams.get("error");

  if (err) {
    return new Response(`Spotify authorization denied: ${err}`, { status: 400 });
  }
  if (!code) {
    return new Response("Missing authorization code", { status: 400 });
  }

  try {
    const redirectUri = resolveSpotifyRedirectUri(request);
    const tokens = await exchangeCodeForTokens(code, redirectUri);
    const refresh = tokens.refresh_token;

    let savedNote = "";
    let topTracksHtml = "";
    if (refresh) {
      const saved = await saveSpotifyRefreshTokenToEnv(refresh);
      if (saved) {
        savedNote = `<p style="color:#15803d;font-weight:700">✓ Saved automatically to your local <code>.env</code> and synced your Top 5 tracks!</p>`;
      }
      try {
        const snapshot = await fetchSpotifyListening();
        await writeSpotifySnapshot(snapshot);
        topTracksHtml = `<h2>Synced Top Artist: ${snapshot.topArtist.name}</h2><ol>${snapshot.tracks
          .map((t) => `<li><strong>${t.title}</strong> — ${t.artist}</li>`)
          .join("")}</ol>`;
      } catch {
        // non-fatal
      }
    }

    return new Response(
      `<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"/><title>Spotify connected</title></head>
<body style="font-family:system-ui,sans-serif;max-width:42rem;margin:2rem auto;padding:0 1rem;line-height:1.5">
  <h1>Spotify connected</h1>
  ${savedNote}
  <p>Also add this to your production (Vercel) environment variables:</p>
  <pre style="background:#f4f4f5;padding:1rem;border-radius:8px;overflow:auto">SPOTIFY_REFRESH_TOKEN=${refresh ?? "(not returned — revoke app access in Spotify settings and try again)"}</pre>
  ${topTracksHtml}
  <p><a href="/">← Back to Jake's NYC Apartment</a></p>
</body></html>`,
      { headers: { "Content-Type": "text/html; charset=utf-8" } },
    );
  } catch (e) {
    const message = e instanceof Error ? e.message : "Token exchange failed";
    return new Response(
      `${message}\n\nOpen /api/spotify/setup to connect using the HTTPS callback (https://jakeadler.dev/api/spotify/callback) or loopback IP (http://127.0.0.1:3000/api/spotify/callback).`,
      { status: 500 },
    );
  }
}
