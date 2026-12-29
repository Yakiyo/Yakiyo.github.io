import { useEffect, useState } from "react";
import { live } from "../data";
import { demoPresence } from "./demo";
import { fetchDiscord } from "./lanyard";
import { fetchTrack } from "./music";
import { LOADING, UNAVAILABLE, type Live, type Presence, type Track } from "./types";

const TIMEOUT_MS = 10_000;

const demo = import.meta.env.DEV
  ? demoPresence(new URLSearchParams(location.search).get("demo") ?? "")
  : undefined;

/**
 * Discord's track wins when it has one. The music source covers everything
 * Discord misses, such as listening on a phone, and the last played track.
 */
export function pickTrack(discord: Live<Track>, music: Live<Track>): Live<Track> {
  if (discord.state === "loading") return LOADING;
  if (discord.state === "ready" && discord.value) return discord;
  if (music.state !== "unavailable") return music;
  return discord;
}

/** Looks everything up once per page load. The only entry point the cards use. */
export function usePresence(): Presence {
  const [discord, setDiscord] = useState<Presence>({ track: LOADING, game: LOADING });
  const [music, setMusic] = useState<Live<Track>>(LOADING);

  useEffect(() => {
    if (demo) return;
    const abort = new AbortController();
    const signal = AbortSignal.any([abort.signal, AbortSignal.timeout(TIMEOUT_MS)]);

    const loadDiscord = async () => {
      let next: Presence = { track: UNAVAILABLE, game: UNAVAILABLE };
      try {
        const { track, game } = await fetchDiscord(live.discordId, signal);
        next = { track: { state: "ready", value: track }, game: { state: "ready", value: game } };
      } catch {
        // The cards show the unavailable state.
      }
      if (!abort.signal.aborted) setDiscord(next);
    };

    const loadMusic = async () => {
      let next: Live<Track> = UNAVAILABLE;
      try {
        if (fetchTrack) next = { state: "ready", value: await fetchTrack(signal) };
      } catch {
        // The card falls back to whatever Discord knows.
      }
      if (!abort.signal.aborted) setMusic(next);
    };

    void loadDiscord();
    void loadMusic();
    return () => abort.abort();
  }, []);

  return demo ?? { track: pickTrack(discord.track, music), game: discord.game };
}
