import { live } from "../data";
import { formatNumber, type Item, type SectionData } from "./Section";

const QUERY = `query ($id: Int!) {
  User(id: $id) {
    statistics {
      anime { count minutesWatched meanScore }
      manga { chaptersRead }
    }
    favourites {
      anime(perPage: 10) { nodes { ...media } }
      manga(perPage: 10) { nodes { ...media } }
    }
  }
  anime: MediaListCollection(userId: $id, type: ANIME, status: CURRENT) { ...entries }
  manga: MediaListCollection(userId: $id, type: MANGA, status: CURRENT) { ...entries }
}
fragment entries on MediaListCollection {
  lists { entries { progress updatedAt media { ...media } } }
}
fragment media on Media {
  id
  type
  siteUrl
  isAdult
  episodes
  chapters
  title { english romaji }
  coverImage { large }
}`;

interface Media {
  id: number;
  type: "ANIME" | "MANGA";
  siteUrl: string;
  isAdult: boolean;
  episodes: number | null;
  chapters: number | null;
  title: { english: string | null; romaji: string };
  coverImage: { large: string };
}

interface Entry {
  progress: number;
  /** Epoch seconds. */
  updatedAt: number;
  media: Media;
}

interface Collection {
  lists: { entries: Entry[] }[];
}

interface Data {
  User: {
    statistics: {
      anime: { count: number; minutesWatched: number; meanScore: number };
      manga: { chaptersRead: number };
    };
    favourites: { anime: { nodes: Media[] }; manga: { nodes: Media[] } };
  };
  anime: Collection;
  manga: Collection;
}

export const anilistLabels = {
  stats: ["Anime watched", "Days watched", "Chapters read", "Mean anime score"],
  lists: ["Watching and reading now", "Favourites"],
};

function toItem(media: Media, detail: string): Item {
  return {
    key: media.id,
    title: media.title.english ?? media.title.romaji,
    detail,
    art: media.coverImage.large,
    url: media.siteUrl,
  };
}

function progressText({ media, progress }: Entry): string {
  if (progress === 0) return "Not started";
  const unit = media.type === "ANIME" ? "Episode" : "Chapter";
  const total = media.episodes ?? media.chapters;
  return total ? `${unit} ${progress} of ${total}` : `${unit} ${progress}`;
}

function currentItems(data: Data): Item[] {
  const entries = [data.anime, data.manga].flatMap((c) => c.lists.flatMap((list) => list.entries));
  // An entry in a custom list appears twice, so keep one per title.
  const unique = [...new Map(entries.map((entry) => [entry.media.id, entry])).values()];
  return unique
    .filter(({ media }) => !media.isAdult)
    .sort((a, b) => b.updatedAt - a.updatedAt)
    .map((entry) => toItem(entry.media, progressText(entry)));
}

/** Alternates between the two, so both show up in a short row. */
function favouriteItems({ anime, manga }: Data["User"]["favourites"]): Item[] {
  const [a, m] = [anime, manga].map(({ nodes }) => nodes.filter((media) => !media.isAdult));
  return Array.from({ length: Math.max(a.length, m.length) }, (_, i) => [a[i], m[i]])
    .flat()
    .filter((media) => media !== undefined)
    .map((media) => toItem(media, media.type === "ANIME" ? "Anime" : "Manga"));
}

export async function loadAnilist(signal: AbortSignal): Promise<SectionData> {
  const response = await fetch("https://graphql.anilist.co", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ query: QUERY, variables: { id: live.anilistUserId } }),
    signal,
  });
  if (!response.ok) throw new Error(`AniList responded with ${response.status}`);
  const { data }: { data: Data } = await response.json();

  const { anime, manga } = data.User.statistics;
  const values = [
    formatNumber(anime.count),
    formatNumber(anime.minutesWatched / 1440),
    formatNumber(manga.chaptersRead),
    // Zero means nothing has been scored.
    anime.meanScore ? `${formatNumber(anime.meanScore)}%` : "–",
  ];
  return {
    stats: anilistLabels.stats.map((label, i) => ({ label, value: values[i] })),
    lists: [
      {
        title: anilistLabels.lists[0],
        items: currentItems(data),
        empty: "Nothing on the go right now.",
      },
      {
        title: anilistLabels.lists[1],
        items: favouriteItems(data.User.favourites),
        empty: "No favourites picked yet.",
      },
    ],
  };
}
