import { getJson } from "../http";
import type { FetchTrack, Track } from "../types";

/** Reads from the Cloudflare Worker in /worker, which holds the Spotify login. */
export function spotify(workerUrl: string): FetchTrack {
  return async (signal) => (await getJson<{ track: Track | null }>(workerUrl, signal)).track;
}
