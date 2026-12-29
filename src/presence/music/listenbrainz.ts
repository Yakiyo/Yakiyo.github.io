import { getJson } from "../http";
import type { FetchTrack, Track } from "../types";

interface Listen {
  /** Epoch seconds. Missing while the track is still playing. */
  listened_at?: number;
  track_metadata: {
    track_name: string;
    artist_name: string;
    release_name?: string;
    additional_info?: { spotify_id?: string; origin_url?: string };
    /** Only present when ListenBrainz recognised the recording. */
    mbid_mapping?: {
      caa_id?: number | null;
      caa_release_mbid?: string | null;
      url_rels?: { url: string }[] | null;
    } | null;
  };
}

function toTrack({ listened_at, track_metadata: meta }: Listen, live: boolean): Track {
  const { caa_id, caa_release_mbid, url_rels } = meta.mbid_mapping ?? {};
  // Listens imported from elsewhere, such as Last.fm, carry no link of their own.
  const matched = url_rels?.find(({ url }) => url.startsWith("https://open.spotify.com/track/"));
  return {
    title: meta.track_name,
    artist: meta.artist_name,
    album: meta.release_name,
    art:
      caa_id && caa_release_mbid
        ? `https://coverartarchive.org/release/${caa_release_mbid}/${caa_id}-250.jpg`
        : undefined,
    url: meta.additional_info?.spotify_id ?? meta.additional_info?.origin_url ?? matched?.url,
    live,
    playedAt: !live && listened_at ? listened_at * 1000 : undefined,
  };
}

/** Sources disagree on capitals, such as "at the Disco" and "At The Disco". */
function isSameSong(a: Track, b: Track): boolean {
  return (
    a.title.toLowerCase() === b.title.toLowerCase() &&
    a.artist.toLowerCase() === b.artist.toLowerCase()
  );
}

/** Reads public listens. Needs no key or server. */
export function listenbrainz(user: string): FetchTrack {
  const base = `https://api.listenbrainz.org/1/user/${encodeURIComponent(user)}`;
  const listens = async (path: string, signal: AbortSignal) => {
    const body = await getJson<{ payload: { listens: Listen[] } }>(`${base}/${path}`, signal);
    return body.payload.listens;
  };

  return async (signal) => {
    const [current] = await listens("playing-now", signal);
    if (current) return toTrack(current, true);

    // One play can be listed twice, once from Spotify and once from Last.fm, so
    // look a little further back for the song before the last one.
    const recent = (await listens("listens?count=10", signal)).map((l) => toTrack(l, false));
    const last = recent.at(0);
    if (!last) return null;
    return { ...last, previous: recent.find((track) => !isSameSong(track, last)) };
  };
}
