import { UNAVAILABLE, type Game, type Presence, type Track } from "./types";

const SOCKET_URL = "wss://api.lanyard.rest/socket";
/** How long to wait for data before the cards stop relying on Lanyard. */
const GRACE_MS = 8_000;
const MAX_RETRY_MS = 60_000;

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
    timestamps?: { start?: number; end?: number };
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
    startedAt: spotify.timestamps?.start,
    endsAt: spotify.timestamps?.end,
  };
}

/** Streams presence for one Discord user. Returns a function that stops it. */
export function watchLanyard(userId: string, onChange: (p: Presence) => void): () => void {
  let socket: WebSocket | undefined;
  let heartbeat: number | undefined;
  let retry: number | undefined;
  let grace: number | undefined;
  let attempts = 0;
  let stopped = false;

  const fail = () => onChange({ track: UNAVAILABLE, game: UNAVAILABLE });

  // Short drops keep showing the last data; only a lasting one clears the cards.
  const startGrace = () => {
    grace ??= window.setTimeout(fail, GRACE_MS);
  };

  const receive = (data: LanyardData | undefined) => {
    clearTimeout(grace);
    grace = undefined;
    attempts = 0;
    // Users who have not joined the Lanyard server are simply absent.
    if (!data) return fail();
    onChange({
      track: { state: "ready", value: toTrack(data) },
      game: { state: "ready", value: toGame(data) },
    });
  };

  const connect = () => {
    startGrace();
    const ws = new WebSocket(SOCKET_URL);
    socket = ws;

    ws.onmessage = (event) => {
      const message = JSON.parse(event.data);
      if (message.op === 1) {
        ws.send(JSON.stringify({ op: 2, d: { subscribe_to_ids: [userId] } }));
        clearInterval(heartbeat);
        heartbeat = window.setInterval(
          () => ws.send(JSON.stringify({ op: 3 })),
          message.d.heartbeat_interval,
        );
      } else if (message.t === "INIT_STATE") {
        receive(message.d?.[userId]);
      } else if (message.t === "PRESENCE_UPDATE") {
        receive(message.d);
      }
    };

    ws.onclose = () => {
      clearInterval(heartbeat);
      if (stopped) return;
      startGrace();
      retry = window.setTimeout(connect, Math.min(1_000 * 2 ** attempts++, MAX_RETRY_MS));
    };
  };

  connect();

  return () => {
    stopped = true;
    clearInterval(heartbeat);
    clearTimeout(retry);
    clearTimeout(grace);
    socket?.close();
  };
}
