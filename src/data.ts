/** The name and description live in content/intro.md. */
export const profile = {
  handle: "Yakiyo",
  email: "rayat1206@gmail.com",
  github: "https://github.com/Yakiyo",
  location: "Dhaka, Bangladesh",
  timeZone: "Asia/Dhaka",
};

/** Public identifiers for the live cards. An empty value turns that source off. */
export const live = {
  discordId: "695307292815654963",
  /** Which source backs up Discord for music. Switch by changing this one value. */
  musicSource: "listenbrainz" as "spotify" | "listenbrainz",
  /** Your username on listenbrainz.org. */
  listenbrainzUser: "Yakiyo",
  /**
   * Only used when musicSource is "spotify". Address of the Worker in /worker,
   * such as https://portfolio-now-playing.NAME.workers.dev
   */
  spotifyWorkerUrl: "",
};

export interface Project {
  name: string;
  description: string;
  language: string;
  stars: number;
}

export const projects: Project[] = [
  {
    name: "deno_hooks",
    description:
      "A Husky-inspired git hooks manager for Deno. Share hooks across a team without shell scripts.",
    language: "TypeScript",
    stars: 31,
  },
  {
    name: "dsm",
    description:
      "Version manager for the Dart SDK. Install, switch and manage versions from one CLI.",
    language: "Rust",
    stars: 10,
  },
  {
    name: "welpy",
    description: "Generates welcome images with user avatars for Carl-bot messages.",
    language: "Python",
    stars: 4,
  },
  {
    name: "tilde",
    description: "A fast terminal client for tldr, the simplified man pages.",
    language: "Go",
    stars: 3,
  },
  {
    name: "gon",
    description: "Version manager for the Go compiler, written in Go.",
    language: "Go",
    stars: 2,
  },
];
