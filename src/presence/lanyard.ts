import { getJson } from "./http";
import type { Game, Track } from "./types";

/** Things Discord reports as "playing" that are not games. */
const NOT_GAMES = new Set([
  "code",
  "visual studio code",
  "visual studio",
  "cursor",
  "zed",
  "neovim",
  "intellij idea",
  "pycharm",
  "webstorm",
  "android studio",
]);

interface Activity {
  type: number;
  name: string;
  details?: string;
  state?: string;
  application_id?: string;
  timestamps?: { start?: number };
  assets?: { large_image?: string };
}

interface LanyardData {
  activities?: Activity[];
  spotify?: {
    track_id: string | null;
    song: string;
    artist: string;
    album: string;
    album_art_url: string | null;
  } | null;
}

function activityArt({ assets, application_id }: Activity): string | undefined {
  const image = assets?.large_image;
  if (!image) return undefined;
  if (image.startsWith("mp:")) return `https://media.discordapp.net/${image.slice(3)}`;
  if (application_id && /^\d+$/.test(image)) {
    return `https://cdn.discordapp.com/app-assets/${application_id}/${image}.png`;
  }
  return undefined;
}

function toGame(data: LanyardData): Game | null {
  const activity = data.activities?.find(
    (a) => a.type === 0 && !NOT_GAMES.has(a.name.toLowerCase()),
  );
  if (!activity) return null;
  return {
    name: activity.name,
    detail: activity.details ?? activity.state,
    art: activityArt(activity),
    startedAt: activity.timestamps?.start,
  };
}

function toTrack({ spotify }: LanyardData): Track | null {
  if (!spotify) return null;
  return {
    title: spotify.song,
    artist: spotify.artist.replaceAll("; ", ", "),
    album: spotify.album,
    art: spotify.album_art_url ?? undefined,
    url: spotify.track_id ? `https://open.spotify.com/track/${spotify.track_id}` : undefined,
    live: true,
  };
}

/** Looks up what one Discord user is doing. Fails if they have not joined the Lanyard server. */
export async function fetchDiscord(
  userId: string,
  signal: AbortSignal,
): Promise<{ track: Track | null; game: Game | null }> {
  const { data } = await getJson<{ data: LanyardData }>(
    `https://api.lanyard.rest/v1/users/${userId}`,
    signal,
  );
  return { track: toTrack(data), game: toGame(data) };
}
