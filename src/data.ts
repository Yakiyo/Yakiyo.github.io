/** The name and description live in content/intro.md. */
export const profile = {
  handle: "Yakiyo",
  email: "rayat1206@gmail.com",
  /** Copied by the Discord button. */
  discord: "yakiyo",
  /** The projects section shows this account's pinned repositories. */
  github: "https://github.com/Yakiyo",
  location: "Dhaka, Bangladesh",
  timeZone: "Asia/Dhaka",
};

/** Public identifiers for the live cards. An empty value turns that source off. */
export const live = {
  discordId: "695307292815654963",
  /** Which source backs up Discord for music. Switch by changing this one value. */
  musicSource: "spotify" as "spotify" | "listenbrainz",
  /** Only used when musicSource is "listenbrainz". Your username there. */
  listenbrainzUser: "Yakiyo",
  /** Address of the Worker in /worker. Serves Steam, and Spotify when that is the musicSource. */
  workerUrl: "https://portfolio-now-playing.yakiyo-spotify.workers.dev",
  /** AniList user id, which stays the same if the username changes. 0 turns the section off. */
  anilistUserId: 763771,
  /** PlayStation trophy cards from platprices.com. No cards turns the section off. */
  platprices: {
    /** Where clicking a card goes. */
    profileUrl: "https://platprices.com/",
    /** For example { src: "https://platprices.com/card/example.png", alt: "My trophy counts" }. */
    cards: [] as { src: string; alt: string }[],
  },
};
