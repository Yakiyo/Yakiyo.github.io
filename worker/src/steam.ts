/** Publishes the games and playtime of one Steam account. */

export interface SteamEnv {
  AUTH: KVNamespace;
  /** 64-bit id of the account to show. Public, so it lives in wrangler.jsonc. */
  STEAM_ID: string;
  STEAM_API_KEY?: string;
}

interface OwnedGame {
  appid: number;
  name: string;
  playtime_forever: number;
  playtime_2weeks?: number;
}

/** Playtimes are in minutes. */
interface Game {
  id: number;
  name: string;
  minutes: number;
  recentMinutes: number;
}

/** Matches `SteamStats` in the site's src/hobbies/steam.ts. */
export interface SteamStats {
  owned: number;
  minutes: number;
  recentMinutes: number;
  recent: Game[];
  mostPlayed: Game[];
}

interface Saved {
  stats: SteamStats;
  /** Epoch ms. */
  at: number;
}

const KEY = "steam";
const FRESH_MS = 60 * 60_000;
/** How long to leave Steam alone after a failed request. */
const RETRY_MS = 5 * 60_000;
const SHOWN = 4;
/** Spacewar, Valve's test app. Mods and non-Steam games borrow its id to play online. */
const HIDDEN = [480];

// Kept per instance. Losing either only costs an extra request.
let saved: Saved | null = null;
let retryAt = 0;

async function callSteam<T>(env: SteamEnv, method: string): Promise<T> {
  const query = new URLSearchParams({
    key: env.STEAM_API_KEY ?? "",
    steamid: env.STEAM_ID,
    include_appinfo: "true",
    include_played_free_games: "true",
  });
  const response = await fetch(`https://api.steampowered.com/IPlayerService/${method}/v1/?${query}`);
  // The address contains the key, so it must stay out of the message.
  if (!response.ok) throw new Error(`Steam ${method} responded with ${response.status}`);
  return (await response.json<{ response: T }>()).response;
}

const toGame = (game: OwnedGame): Game => ({
  id: game.appid,
  name: game.name,
  minutes: game.playtime_forever,
  recentMinutes: game.playtime_2weeks ?? 0,
});

const toGames = (games: OwnedGame[] = []) =>
  games.filter((game) => !HIDDEN.includes(game.appid)).map(toGame);

const sum = (values: number[]) => values.reduce((total, value) => total + value, 0);

async function fetchStats(env: SteamEnv): Promise<SteamStats> {
  const [library, played] = await Promise.all([
    callSteam<{ game_count?: number; games?: OwnedGame[] }>(env, "GetOwnedGames"),
    callSteam<{ games?: OwnedGame[] }>(env, "GetRecentlyPlayedGames"),
  ]);
  // Steam sends an empty answer, not an error, when the account hides its games.
  if (library.game_count === undefined) throw new Error("Steam game details are not public");

  const games = toGames(library.games);
  const recent = toGames(played.games);
  return {
    owned: library.game_count,
    minutes: sum(games.map((game) => game.minutes)),
    recentMinutes: sum(recent.map((game) => game.recentMinutes)),
    recent: recent.sort((a, b) => b.recentMinutes - a.recentMinutes).slice(0, SHOWN),
    mostPlayed: games
      .filter((game) => game.minutes > 0)
      .sort((a, b) => b.minutes - a.minutes)
      .slice(0, SHOWN),
  };
}

/** At most an hour old, or the last good answer while Steam is failing. Null when there is none. */
export async function steamStats(env: SteamEnv): Promise<SteamStats | null> {
  const fresh = () => saved && Date.now() - saved.at < FRESH_MS;

  if (!fresh()) saved = (await env.AUTH.get<Saved>(KEY, "json")) ?? saved;
  if (!fresh() && Date.now() >= retryAt) {
    try {
      if (!env.STEAM_API_KEY || !env.STEAM_ID) throw new Error("Steam is not set up");
      saved = { stats: await fetchStats(env), at: Date.now() };
      await env.AUTH.put(KEY, JSON.stringify(saved));
    } catch (error) {
      console.error(error);
      retryAt = Date.now() + RETRY_MS;
    }
  }
  return saved?.stats ?? null;
}
