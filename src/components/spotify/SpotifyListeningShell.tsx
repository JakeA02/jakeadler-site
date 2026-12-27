"use client";

import type { SpotifyListeningSnapshot } from "@/lib/spotify-types";
import { SpotifyListeningProvider } from "./SpotifyListeningProvider";

export function SpotifyListeningShell({
  initial,
  children,
}: {
  initial: SpotifyListeningSnapshot;
  children: React.ReactNode;
}) {
  return <SpotifyListeningProvider initial={initial}>{children}</SpotifyListeningProvider>;
}