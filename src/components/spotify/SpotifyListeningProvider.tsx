"use client";

import React, { createContext, useContext, useEffect, useMemo, useState } from "react";
import type { SpotifyListeningSnapshot } from "@/lib/spotify-types";

const STORAGE_KEY = "jakeadler.spotify.listening.v1";

export type SpotifyListeningState = {
  data: SpotifyListeningSnapshot | null;
  /** True while the first fetch for this session is in flight and we have nothing to show yet. */
  loading: boolean;
  /** True when revalidating but we already have a snapshot to display. */
  refreshing: boolean;
  error: boolean;
};

const SpotifyListeningContext = createContext<SpotifyListeningState>({
  data: null,
  loading: true,
  refreshing: false,
  error: false,
});

function readStoredSnapshot(): SpotifyListeningSnapshot | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as SpotifyListeningSnapshot;
  } catch {
    return null;
  }
}

function storeSnapshot(snapshot: SpotifyListeningSnapshot) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(snapshot));
  } catch {
    // private mode / quota
  }
}

type ApiPayload = SpotifyListeningSnapshot & {
  meta?: { fromCache?: boolean; ok?: boolean };
};

export function SpotifyListeningProvider({
  children,
  initial,
}: {
  children: React.ReactNode;
  initial: SpotifyListeningSnapshot;
}) {
  const [data, setData] = useState<SpotifyListeningSnapshot | null>(() => {
    const stored = readStoredSnapshot();
    if (stored?.source === "spotify" && stored.tracks.length) return stored;
    if (initial.source === "spotify") return initial;
    return stored ?? initial;
  });
  const [loading, setLoading] = useState(() => !data || data.source === "fallback");
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState(false);

  useEffect(() => {
    let cancelled = false;
    const hadSpotify = data?.source === "spotify";

    const run = async () => {
      if (hadSpotify) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      try {
        const res = await fetch("/api/spotify/listening", { cache: "no-store" });
        const json = (await res.json()) as ApiPayload;
        if (cancelled) return;

        const snapshot: SpotifyListeningSnapshot = {
          fetchedAt: json.fetchedAt,
          source: json.source,
          topArtist: json.topArtist,
          tracks: json.tracks,
        };
        if (snapshot.tracks?.length) {
          setData(snapshot);
          if (snapshot.source === "spotify") {
            storeSnapshot(snapshot);
          }
          setError(false);
        } else if (!hadSpotify) {
          setError(true);
        }
      } catch {
        if (!cancelled && !hadSpotify) setError(true);
      } finally {
        if (!cancelled) {
          setLoading(false);
          setRefreshing(false);
        }
      }
    };

    void run();
    return () => {
      cancelled = true;
    };
    // Run once on mount to revalidate the 7-day Spotify snapshot
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const value = useMemo(
    () => ({
      data,
      loading,
      refreshing,
      error,
    }),
    [data, loading, refreshing, error],
  );

  return <SpotifyListeningContext.Provider value={value}>{children}</SpotifyListeningContext.Provider>;
}

export function useSpotifyListening() {
  return useContext(SpotifyListeningContext);
}