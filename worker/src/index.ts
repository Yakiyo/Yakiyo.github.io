/**
 * Publishes the song playing on one Spotify account, or the last one played,
 * and the playtime of one Steam account.
 *
 *   GET /          the track, as JSON
 *   GET /steam     Steam games and playtime, as JSON
 *   GET /login     connects the account; open it again when the login expires
 *   GET /callback  where Spotify returns to after /login
 */

import { steamStats, type SteamEnv } from "./steam";

interface Env extends SteamEnv {
  SPOTIFY_CLIENT_ID: string;
  SPOTIFY_CLIENT_SECRET: string;
}

interface Auth {
  refreshToken: string;
  accessToken: string;
  /** Epoch ms. */
  expiresAt: number;
}

interface SpotifyTrack {
  type: string;
  name: string;
  artists: { name: string }[];
  album: { name: string; images: { url: string; width: number | null }[] };
  external_urls: { spotify?: string };
}

/** Matches `Track` in the site's src/presence/types.ts. */
interface Track {
  title: string;
  artist: string;
  album: string;
  art?: string;
  url?: string;
  live: boolean;
  playedAt?: number;
  previous?: Track;
}

const SCOPES = "user-read-currently-playing user-read-recently-played";
const AUTH_KEY = "auth";
/** However many visitors there are, each instance asks Spotify at most this often. */
const FRESH_MS = 15_000;
/** How long an old answer may stand in while Spotify is failing. */
const STALE_MS = 5 * 60_000;

class LoginRequired extends Error {}

// Kept per instance. Losing either only costs an extra request.
let auth: Auth | undefined;
let latest: { track: Track | null; at: number } | undefined;

async function requestToken(env: Env, params: Record<string, string>): Promise<Response> {
  return fetch("https://accounts.spotify.com/api/token", {
    method: "POST",
    headers: {
      Authorization: `Basic ${btoa(`${env.SPOTIFY_CLIENT_ID}:${env.SPOTIFY_CLIENT_SECRET}`)}`,
    },
    body: new URLSearchParams(params),
  });
}

async function readAuth(response: Response, previousRefreshToken = ""): Promise<Auth> {
  const body = await response.json<{
    access_token: string;
    refresh_token?: string;
    expires_in: number;
  }>();
  return {
    accessToken: body.access_token,
    // Spotify only sometimes sends a new one. When it does, the old one stops working.
    refreshToken: body.refresh_token ?? previousRefreshToken,
    expiresAt: Date.now() + body.expires_in * 1000,
  };
}

async function saveAuth(env: Env, next: Auth) {
  auth = next;
  await env.AUTH.put(AUTH_KEY, JSON.stringify(next));
}

async function accessToken(env: Env, rejected?: string): Promise<string> {
  const usable = (a?: Auth | null) =>
    a && a.accessToken !== rejected && a.expiresAt > Date.now() + 60_000;

  if (usable(auth)) return auth!.accessToken;
  const stored = await env.AUTH.get<Auth>(AUTH_KEY, "json");
  if (!stored) throw new LoginRequired();
  if (usable(stored)) {
    auth = stored;
    return stored.accessToken;
  }

  const response = await requestToken(env, {
    grant_type: "refresh_token",
    refresh_token: stored.refreshToken,
  });
  if (response.status === 400) {
    const { error } = await response.json<{ error?: string }>();
    if (error === "invalid_grant") throw new LoginRequired();
  }
  if (!response.ok) throw new Error(`Token refresh failed with ${response.status}`);
  const next = await readAuth(response, stored.refreshToken);
  await saveAuth(env, next);
  return next.accessToken;
}

function callSpotify(path: string, token: string): Promise<Response> {
  return fetch(`https://api.spotify.com/v1/me/player/${path}`, {
    headers: { Authorization: `Bearer ${token}` },
  });
}

async function getPlayer<T>(env: Env, path: string): Promise<T | null> {
  const token = await accessToken(env);
  let response = await callSpotify(path, token);
  if (response.status === 401) response = await callSpotify(path, await accessToken(env, token));
  if (response.status === 204) return null;
  if (!response.ok) throw new Error(`Spotify responded with ${response.status}`);
  return response.json<T>();
}

function toTrack(item: SpotifyTrack, live: boolean, playedAt?: number): Track {
  const { images } = item.album;
  return {
    title: item.name,
    artist: item.artists.map((a) => a.name).join(", "),
    album: item.album.name,
    art: (images.find((i) => i.width === 300) ?? images[0])?.url,
    url: item.external_urls.spotify,
    live,
    playedAt,
  };
}

async function findTrack(env: Env): Promise<Track | null> {
  const current = await getPlayer<{ is_playing: boolean; item: SpotifyTrack | null }>(
    env,
    "currently-playing",
  );
  // Podcast episodes have a different shape and are skipped.
  if (current?.is_playing && current.item?.type === "track") return toTrack(current.item, true);

  const recent = await getPlayer<{ items: { track: SpotifyTrack; played_at: string }[] }>(
    env,
    "recently-played?limit=10",
  );
  const played = (recent?.items ?? []).map((item) =>
    toTrack(item.track, false, Date.parse(item.played_at)),
  );
  const last = played.at(0);
  if (!last) return null;
  // Skip repeats, so a song on loop is not shown twice.
  const previous = played.find((t) => t.title !== last.title || t.artist !== last.artist);
  return { ...last, previous };
}

function json(body: unknown, status = 200): Response {
  return Response.json(body, {
    status,
    headers: { "Access-Control-Allow-Origin": "*", "Cache-Control": "no-store" },
  });
}

async function nowPlaying(env: Env): Promise<Response> {
  if (latest && Date.now() - latest.at < FRESH_MS) return json({ track: latest.track });
  try {
    latest = { track: await findTrack(env), at: Date.now() };
    return json({ track: latest.track });
  } catch (error) {
    if (error instanceof LoginRequired) return json({ error: "login_required" }, 503);
    console.error(error);
    if (latest && Date.now() - latest.at < STALE_MS) return json({ track: latest.track });
    return json({ error: "spotify_unavailable" }, 502);
  }
}

async function steam(env: Env): Promise<Response> {
  const stats = await steamStats(env);
  return stats ? json(stats) : json({ error: "steam_unavailable" }, 502);
}

const COOKIE = "login_state";
const COOKIE_FLAGS = "Path=/callback; HttpOnly; Secure; SameSite=Lax";

function login(env: Env, origin: string): Response {
  const state = crypto.randomUUID();
  const query = new URLSearchParams({
    client_id: env.SPOTIFY_CLIENT_ID,
    response_type: "code",
    redirect_uri: `${origin}/callback`,
    scope: SCOPES,
    state,
  });
  return new Response(null, {
    status: 302,
    headers: {
      Location: `https://accounts.spotify.com/authorize?${query}`,
      "Set-Cookie": `${COOKIE}=${state}; Max-Age=600; ${COOKIE_FLAGS}`,
    },
  });
}

async function callback(request: Request, env: Env, url: URL): Promise<Response> {
  const state = url.searchParams.get("state");
  const code = url.searchParams.get("code");
  const cookies = (request.headers.get("Cookie") ?? "").split("; ");
  if (!state || !cookies.includes(`${COOKIE}=${state}`)) {
    return new Response("This login link is no longer valid. Open /login again.", { status: 400 });
  }
  if (!code) return new Response("Spotify was not connected.", { status: 400 });

  const response = await requestToken(env, {
    grant_type: "authorization_code",
    code,
    redirect_uri: `${url.origin}/callback`,
  });
  if (!response.ok) {
    const { error } = await response
      .json<{ error?: string }>()
      .catch((): { error?: string } => ({}));
    const advice =
      error === "invalid_client"
        ? "The client ID or secret is wrong. Set them again with wrangler secret put."
        : "Open /login to try again. Reloading this page won't work.";
    return new Response(`Spotify refused the login (${error ?? response.status}). ${advice}`, {
      status: 502,
    });
  }
  const next = await readAuth(response);

  // Anyone can open /login, but Spotify only lets the app's owner, and people the
  // owner added in the dashboard, use the API. This stops strangers taking over.
  const check = await callSpotify("currently-playing", next.accessToken);
  if (!check.ok) {
    return new Response("This Spotify account can't be used here.", { status: 403 });
  }

  await saveAuth(env, next);
  latest = undefined;
  return new Response("Connected. You can close this tab.", {
    headers: { "Set-Cookie": `${COOKIE}=; Max-Age=0; ${COOKIE_FLAGS}` },
  });
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (request.method !== "GET") return new Response("Method not allowed", { status: 405 });
    if (url.pathname === "/") return nowPlaying(env);
    if (url.pathname === "/steam") return steam(env);
    if (url.pathname === "/login") return login(env, url.origin);
    if (url.pathname === "/callback") return callback(request, env, url);
    return new Response("Not found", { status: 404 });
  },
} satisfies ExportedHandler<Env>;
