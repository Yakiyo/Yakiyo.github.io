import { live } from "../data";
import { getJson } from "../presence/http";
import { formatNumber, type Item, type SectionData } from "./Section";

/** Playtimes are in minutes. */
interface Game {
  id: number;
  name: string;
  minutes: number;
  recentMinutes: number;
}

/** Sent by the Worker, see worker/src/steam.ts. */
interface SteamStats {
  owned: number;
  minutes: number;
  recentMinutes: number;
  recent: Game[];
  mostPlayed: Game[];
}

export const steamLabels = {
  stats: ["Games owned", "Hours played", "Hours in the last two weeks"],
  lists: ["Recently played", "Most played"],
};

const hours = (minutes: number) => formatNumber(minutes / 60);

function playtime(minutes: number): string {
  if (minutes < 60) return minutes === 1 ? "1 minute" : `${minutes} minutes`;
  const value = hours(minutes);
  return value === "1" ? "1 hour" : `${value} hours`;
}

function toItem(game: Game, minutes: number): Item {
  return {
    key: game.id,
    title: game.name,
    detail: playtime(minutes),
    // Some games have no cover at this address. Their name is shown instead.
    art: `https://cdn.cloudflare.steamstatic.com/steam/apps/${game.id}/library_600x900.jpg`,
    url: `https://store.steampowered.com/app/${game.id}`,
  };
}

export async function loadSteam(signal: AbortSignal): Promise<SectionData> {
  const stats = await getJson<SteamStats>(`${live.workerUrl}/steam`, signal);
  const values = [formatNumber(stats.owned), hours(stats.minutes), hours(stats.recentMinutes)];
  return {
    stats: steamLabels.stats.map((label, i) => ({ label, value: values[i] })),
    lists: [
      {
        title: steamLabels.lists[0],
        items: stats.recent.map((game) => toItem(game, game.recentMinutes)),
        empty: "Nothing in the last two weeks.",
      },
      {
        title: steamLabels.lists[1],
        items: stats.mostPlayed.map((game) => toItem(game, game.minutes)),
        empty: "Nothing played yet.",
      },
    ],
  };
}
