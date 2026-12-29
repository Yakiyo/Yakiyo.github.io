import { useEffect, useMemo, useState } from "react";
import { live } from "../data";
import { demoPresence } from "./demo";
import { watchLanyard } from "./lanyard";
import { watchLastfm } from "./lastfm";
import { LOADING, UNAVAILABLE, type Live, type Presence, type Track } from "./types";

const hasLanyard = live.discordId !== "";
const hasLastfm = live.lastfmUser !== "" && live.lastfmKey !== "";

const demo = import.meta.env.DEV
  ? demoPresence(new URLSearchParams(location.search).get("demo") ?? "")
  : undefined;

/**
 * Discord's track wins because it is instant and has timing. Last.fm covers
 * everything Discord misses, such as listening on a phone, and also supplies
 * the last played track.
 */
export function pickTrack(discord: Live<Track>, lastfm: Live<Track>): Live<Track> {
  if (discord.state === "ready" && discord.value) return discord;
  if (lastfm.state === "ready" && lastfm.value) return lastfm;
  if (discord.state === "loading" || lastfm.state === "loading") return LOADING;
  if (discord.state === "ready" || lastfm.state === "ready") return { state: "ready", value: null };
  return UNAVAILABLE;
}

/** The only entry point the cards use, so either source can be swapped out here. */
export function usePresence(): Presence {
  const [discord, setDiscord] = useState<Presence>(() => {
    const initial = hasLanyard ? LOADING : UNAVAILABLE;
    return { track: initial, game: initial };
  });
  const [lastfm, setLastfm] = useState<Live<Track>>(hasLastfm ? LOADING : UNAVAILABLE);

  useEffect(() => {
    if (demo || !hasLanyard) return;
    return watchLanyard(live.discordId, setDiscord);
  }, []);

  useEffect(() => {
    if (demo || !hasLastfm) return;
    return watchLastfm(live.lastfmUser, live.lastfmKey, setLastfm);
  }, []);

  return useMemo(
    () => demo ?? { track: pickTrack(discord.track, lastfm), game: discord.game },
    [discord, lastfm],
  );
}
