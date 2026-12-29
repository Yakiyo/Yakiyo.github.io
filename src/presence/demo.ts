import { LOADING, UNAVAILABLE, type Presence } from "./types";

/** Sample states for checking the cards in development: open `/?demo=active`. */
export function demoPresence(name: string): Presence | undefined {
  const now = Date.now();
  switch (name) {
    case "active":
      return {
        track: {
          state: "ready",
          value: {
            title: "Sample song",
            artist: "Sample artist",
            album: "Sample album",
            url: "https://open.spotify.com",
            live: true,
          },
        },
        game: {
          state: "ready",
          value: { name: "Sample game", detail: "Exploring", startedAt: now - 4_320_000 },
        },
      };
    case "phone":
      return {
        track: {
          state: "ready",
          value: { title: "Sample song", artist: "Sample artist", live: true },
        },
        game: { state: "ready", value: null },
      };
    case "last":
      return {
        track: {
          state: "ready",
          value: {
            title: "Sample song",
            artist: "Sample artist",
            live: false,
            playedAt: now - 7_500_000,
            previous: {
              title: "Another sample song with a longer title",
              artist: "Another artist",
              live: false,
              playedAt: now - 7_800_000,
            },
          },
        },
        game: { state: "ready", value: null },
      };
    case "long":
      return {
        track: {
          state: "ready",
          value: {
            title: "An extremely long song title that keeps going (Remastered Deluxe Anniversary Edition)",
            artist: "First Artist, Second Artist, Third Artist, Fourth Artist, Fifth Artist",
            album: "An equally long album name for good measure",
            art: "https://example.invalid/missing.png",
            live: true,
          },
        },
        game: {
          state: "ready",
          value: {
            name: "The Very Long Game Name: Definitive Game of the Year Edition",
            detail: "Doing something with an unusually long description in the final chapter",
            art: "https://example.invalid/missing.png",
            startedAt: now - 60_000,
          },
        },
      };
    case "idle":
      return { track: { state: "ready", value: null }, game: { state: "ready", value: null } };
    case "loading":
      return { track: LOADING, game: LOADING };
    case "unavailable":
      return { track: UNAVAILABLE, game: UNAVAILABLE };
  }
}
