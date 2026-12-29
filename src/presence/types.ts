export interface Track {
  title: string;
  artist: string;
  album?: string;
  art?: string;
  url?: string;
  /** True while playing, false for the last played track. */
  live: boolean;
  /** Epoch ms. Only set for a last played track. */
  playedAt?: number;
  /** The song played before this one. Only set for a last played track, if the source knows. */
  previous?: Track;
}

/** Looks up the current or last played track, or null when there is none. */
export type FetchTrack = (signal: AbortSignal) => Promise<Track | null>;

/** What the visitor sees on the activity card. */
export interface Activity {
  kind: "game" | "coding";
  name: string;
  detail?: string;
  art?: string;
  startedAt?: number;
}

/** `ready` with a null value means the source works and has nothing to report. */
export type Live<T> =
  | { state: "loading" }
  | { state: "ready"; value: T | null }
  | { state: "unavailable" };

export interface Presence {
  track: Live<Track>;
  activity: Live<Activity>;
}

export const LOADING = { state: "loading" } as const;
export const UNAVAILABLE = { state: "unavailable" } as const;
