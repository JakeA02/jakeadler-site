import {
  getSpotifyClientConfig,
  SPOTIFY_HTTPS_CALLBACK_URI,
  spotifyLoopbackRedirectUri,
} from "@/lib/spotify";

/**
 * Interactive Spotify OAuth setup wizard.
 * Uses pure HTTPS (https://jakeadler.dev/api/spotify/callback) by default so Spotify
 * never rejects the redirect URI as "not secure", with an instant paste-and-exchange box
 * that writes SPOTIFY_REFRESH_TOKEN to `.env` and syncs your Top 5 tracks automatically.
 */
export function GET() {
  const { clientId, refreshToken } = getSpotifyClientConfig();
  const httpsUri = SPOTIFY_HTTPS_CALLBACK_URI ?? "https://jakeadler.dev/api/spotify/callback";
  const loopbackUri = spotifyLoopbackRedirectUri(3000);

  return new Response(
    `<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"/><title>Spotify Setup</title>
<style>
  body { font-family: system-ui, -apple-system, sans-serif; max-width: 44rem; margin: 2rem auto; padding: 0 1.25rem; line-height: 1.55; color: #1f1b2e; background: #f8fafc; }
  .card { background: #fff; border: 2px solid #231c33; border-radius: 16px; padding: 1.25rem 1.5rem; margin: 1rem 0; box-shadow: 0 4px 0 #231c33; }
  pre, code { font-family: ui-monospace, SFMono-Regular, Menlo, monospace; }
  pre { background: #f1f5f9; padding: 0.75rem 1rem; border-radius: 10px; overflow: auto; user-select: all; margin: 0.5rem 0; }
  .btn { display: inline-block; background: #1db954; color: #fff; font-weight: 700; text-decoration: none; padding: 0.65rem 1.15rem; border-radius: 999px; border: 2px solid #231c33; box-shadow: 0 3px 0 #231c33; cursor: pointer; font-size: 0.95rem; }
  .btn:hover { filter: brightness(1.05); }
  .btn-dark { background: #231c33; }
  input { width: 100%; box-sizing: border-box; padding: 0.65rem 0.85rem; border: 2px solid #231c33; border-radius: 10px; font-size: 0.9rem; margin: 0.5rem 0 0.75rem; }
  .ok { color: #15803d; font-weight: 700; }
  .err { color: #b91c1c; font-weight: 700; }
</style>
</head>
<body>
  <h1>Spotify Top 5 Setup</h1>
  <p>
    <strong>Client ID:</strong> ${clientId ? `<code>${clientId.slice(0, 10)}…</code>` : '<span class="err">(missing in .env)</span>'}
    &nbsp;·&nbsp;
    <strong>Refresh Token:</strong> ${refreshToken ? '<span class="ok">Set ✓</span>' : "<span>Not set yet</span>"}
  </p>

  <div class="card">
    <h2 style="margin-top:0">Recommended: Pure HTTPS Setup (No non-HTTPS warnings!)</h2>
    <ol>
      <li>In <a href="https://developer.spotify.com/dashboard" target="_blank" rel="noopener noreferrer">Spotify Developer Dashboard</a> → your app → <strong>Settings → Redirect URIs</strong>, paste this HTTPS URI, click <strong>Add</strong>, then click <strong>Save</strong> at the bottom:
        <pre>${httpsUri}</pre>
      </li>
      <li>Click below to approve Spotify access (opens in a new tab):
        <div style="margin:0.75rem 0">
          <a class="btn" href="/api/spotify/login?mode=https" target="_blank" rel="noopener noreferrer">1. Authorize with Spotify (HTTPS) ↗</a>
        </div>
      </li>
      <li>After you click <strong>Agree</strong>, Spotify redirects that tab to <code>https://jakeadler.dev/api/spotify/callback?code=...</code> (it may show a 404 until you deploy — that&apos;s totally fine!). <strong>Copy the entire URL from that tab&apos;s address bar</strong> and paste it below:
        <input id="codeInput" type="text" placeholder="Paste https://jakeadler.dev/api/spotify/callback?code=AQB... here" />
        <button id="saveBtn" class="btn btn-dark" type="button">2. Save Token to .env &amp; Fetch Top 5</button>
        <div id="status" style="margin-top:0.85rem"></div>
      </li>
    </ol>
  </div>

  <div class="card" style="opacity:0.9">
    <h3 style="margin-top:0">Alternative: Local Loopback IP (1-click, no paste)</h3>
    <p style="font-size:0.9rem">Spotify blocks <code>localhost</code>, but allows explicit IPv4 loopback with a port. If you register this exact URI (and click <strong>Add</strong> + <strong>Save</strong>):
      <pre>${loopbackUri}</pre>
      then open <a href="${loopbackUri.replace("/callback", "/login")}">${loopbackUri.replace("/callback", "/login")}</a>.
    </p>
  </div>

  <script>
    const btn = document.getElementById("saveBtn");
    const input = document.getElementById("codeInput");
    const status = document.getElementById("status");
    btn.addEventListener("click", async () => {
      status.innerHTML = "Exchanging code with Spotify…";
      btn.disabled = true;
      try {
        const res = await fetch("/api/spotify/exchange", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ codeOrUrl: input.value, redirectUri: ${JSON.stringify(httpsUri)} }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "Exchange failed");
        const tracks = (data.snapshot?.tracks || [])
          .map((t) => "<li><strong>" + t.title + "</strong> — " + t.artist + "</li>")
          .join("");
        status.innerHTML =
          '<p class="ok">✓ Connected! Saved SPOTIFY_REFRESH_TOKEN to .env and synced your real Top 5!</p>' +
          '<p><strong>Top Artist:</strong> ' + (data.snapshot?.topArtist?.name || "—") + '</p>' +
          '<ol>' + tracks + '</ol>' +
          '<p style="font-size:0.85rem">Remember to also add <code>SPOTIFY_REFRESH_TOKEN</code> to Vercel env vars when you deploy.</p>' +
          '<p><a href="/">← Back to Jake\\'s NYC Apartment</a></p>';
      } catch (err) {
        status.innerHTML = '<p class="err">Error: ' + (err.message || err) + '</p>';
      } finally {
        btn.disabled = false;
      }
    });
  </script>
</body></html>`,
    { headers: { "Content-Type": "text/html; charset=utf-8" } },
  );
}
