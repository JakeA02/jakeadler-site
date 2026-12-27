export type SpotifyTrackRow = {
  rank: number;
  title: string;
  artist: string;
  duration: string;
  spotifyUrl: string | null;
  albumArtUrl: string | null;
};

export type SpotifyListeningSnapshot = {
  fetchedAt: string;
  source: "spotify" | "fallback";
  topArtist: {
    name: string;
    imageUrl: string | null;
    spotifyUrl: string | null;
  };
  tracks: SpotifyTrackRow[];
};