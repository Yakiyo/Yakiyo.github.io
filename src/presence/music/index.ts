import { live } from "../../data";
import type { FetchTrack } from "../types";
import { listenbrainz } from "./listenbrainz";
import { spotify } from "./spotify";

/** Each source, or undefined while its setting in data.ts is empty. */
const sources: Record<typeof live.musicSource, FetchTrack | undefined> = {
  spotify: live.spotifyWorkerUrl ? spotify(live.spotifyWorkerUrl) : undefined,
  listenbrainz: live.listenbrainzUser ? listenbrainz(live.listenbrainzUser) : undefined,
};

export const fetchTrack = sources[live.musicSource];
