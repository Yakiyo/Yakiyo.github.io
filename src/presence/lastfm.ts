import { UNAVAILABLE, type Live, type Track } from "./types";

const POLL_MS = 30_000;
/** Consecutive failures tolerated before the last known track is dropped. */
const MAX_FAILURES = 3;
/** Last.fm serves this grey star when it has no cover. */
const NO_COVER = "2a96cbd8b46e442fc41c2b86b821562f";

interface LastfmTrack {
  name: string;
  url?: string;
  artist: { "#text": string };
  album?: { "#text": string };
  image?: { size: string; "#text": string }[];
  date?: { uts: string };
  "@attr"?: { nowplaying?: string };
}

function toTrack(raw: LastfmTrack): Track {
  const art = raw.image?.find((i) => i.size === "extralarge")?.["#text"];
  return {
    title: raw.name,
    artist: raw.artist["#text"],
    album: raw.album?.["#text"] || undefined,
    art: art && !art.includes(NO_COVER) ? art : undefined,
    url: raw.url,
    live: raw["@attr"]?.nowplaying === "true",
    playedAt: raw.date ? Number(raw.date.uts) * 1000 : undefined,
  };
}

async function fetchLatest(user: string, key: string, signal: AbortSignal) {
  const query = new URLSearchParams({
    method: "user.getrecenttracks",
    user,
    api_key: key,
    format: "json",
    limit: "1",
  });
  const response = await fetch(`https://ws.audioscrobbler.com/2.0/?${query}`, { signal });
  if (!response.ok) throw new Error(`Last.fm responded with ${response.status}`);
  const body = await response.json();
  if (body.error) throw new Error(`Last.fm error ${body.error}`);
  // A lone track can arrive as an object instead of a list.
  const [latest] = [body.recenttracks?.track ?? []].flat() as LastfmTrack[];
  return latest ? toTrack(latest) : null;
}

/** Polls the latest track while the page is visible. Returns a function that stops it. */
export function watchLastfm(
  user: string,
  key: string,
  onChange: (track: Live<Track>) => void,
): () => void {
  const abort = new AbortController();
  let timer: number | undefined;
  let failures = 0;
  let loaded = false;
  let busy = false;

  const poll = async () => {
    if (busy) return;
    busy = true;
    clearTimeout(timer);
    try {
      const value = await fetchLatest(user, key, abort.signal);
      if (abort.signal.aborted) return;
      failures = 0;
      loaded = true;
      onChange({ state: "ready", value });
    } catch {
      if (abort.signal.aborted) return;
      failures += 1;
      if (!loaded || failures >= MAX_FAILURES) onChange(UNAVAILABLE);
    } finally {
      busy = false;
    }
    if (!document.hidden) timer = window.setTimeout(poll, POLL_MS);
  };

  const onVisibility = () => {
    if (document.hidden) clearTimeout(timer);
    else void poll();
  };

  document.addEventListener("visibilitychange", onVisibility);
  void poll();

  return () => {
    abort.abort();
    clearTimeout(timer);
    document.removeEventListener("visibilitychange", onVisibility);
  };
}
