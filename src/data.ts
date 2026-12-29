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
  /** Only used when musicSource is "spotify". Address of the Worker in /worker. */
  spotifyWorkerUrl: "https://portfolio-now-playing.yakiyo-spotify.workers.dev",
};
