import { getJson } from "./http";
import type { Activity, Track } from "./types";

/** Discord reports editors as "playing", just like games. Names are matched in lower case. */
const EDITORS = new Map([
  ["code", "Visual Studio Code"],
  ["visual studio code", "Visual Studio Code"],
  ["visual studio", "Visual Studio"],
  ["cursor", "Cursor"],
  ["zed", "Zed"],
  ["neovim", "Neovim"],
  ["intellij idea", "IntelliJ IDEA"],
  ["pycharm", "PyCharm"],
  ["webstorm", "WebStorm"],
  ["android studio", "Android Studio"],
]);

interface DiscordActivity {
  type: number;
  name: string;
  details?: string;
  state?: string;
  application_id?: string;
  timestamps?: { start?: number };
  assets?: { large_image?: string };
}

interface LanyardData {
  activities?: DiscordActivity[];
  spotify?: {
    track_id: string | null;
    song: string;
    artist: string;
    album: string;
    album_art_url: string | null;
  } | null;
}

function activityArt({ assets, application_id }: DiscordActivity): string | undefined {
  const image = assets?.large_image;
  if (!image) return undefined;
  if (image.startsWith("mp:")) return `https://media.discordapp.net/${image.slice(3)}`;
  if (application_id && /^\d+$/.test(image)) {
    return `https://cdn.discordapp.com/app-assets/${application_id}/${image}.png`;
  }
  return undefined;
}

/** A running game, or else an open code editor. */
function toActivity(data: LanyardData): Activity | null {
  const playing = data.activities?.filter((a) => a.type === 0) ?? [];
  const editorName = (a: DiscordActivity) => EDITORS.get(a.name.toLowerCase());

  const game = playing.find((a) => !editorName(a));
  if (game) {
    return {
      kind: "game",
      name: game.name,
      detail: game.details ?? game.state,
      art: activityArt(game),
      startedAt: game.timestamps?.start,
    };
  }

  const editor = playing.at(0);
  if (!editor) return null;
  // Leaves out the details and artwork, which reveal file, workspace and language.
  return {
    kind: "coding",
    name: editorName(editor) ?? editor.name,
    startedAt: editor.timestamps?.start,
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
): Promise<{ track: Track | null; activity: Activity | null }> {
  const { data } = await getJson<{ data: LanyardData }>(
    `https://api.lanyard.rest/v1/users/${userId}`,
    signal,
  );
  return { track: toTrack(data), activity: toActivity(data) };
}
