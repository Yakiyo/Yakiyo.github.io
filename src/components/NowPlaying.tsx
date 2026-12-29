import { Headphones, Music } from "lucide-react";
import type { Live, Track } from "../presence/types";
import { Cover } from "./Cover";
import { Tile } from "./Tile";

const relative = new Intl.RelativeTimeFormat("en", { numeric: "auto" });

function playedAgo(at: number): string {
  const minutes = Math.round((Date.now() - at) / 60_000);
  if (minutes < 1) return "Just now";
  if (minutes < 60) return relative.format(-minutes, "minute");
  if (minutes < 60 * 24) return relative.format(-Math.round(minutes / 60), "hour");
  return relative.format(-Math.round(minutes / 1440), "day");
}

function idleText(track: Live<Track>): [string, string] {
  if (track.state === "loading") return ["Checking", "Looking for the current song"];
  if (track.state === "unavailable") return ["No signal", "Music status is unavailable right now"];
  return ["Nothing playing", "It's quiet right now"];
}

interface SongProps {
  title: string;
  detail: string;
  track?: Track | null;
  /** Artwork size, and how many lines the title may use. */
  size: "small" | "medium" | "large";
  className?: string;
}

const coverSize = { small: "size-20", medium: "size-20 xl:size-32", large: "size-20 xl:size-40" };

function Song({ title, detail, track, size, className = "" }: SongProps) {
  return (
    <div
      className={`flex flex-1 items-center gap-4 ${size === "small" ? "" : "xl:gap-6"} ${className}`}
    >
      <Cover
        src={track?.art}
        fallback={<Music size={32} aria-hidden="true" />}
        className={coverSize[size]}
      />
      <div className="min-w-0 flex-1">
        <p
          className={`truncate font-display text-xl leading-tight font-semibold ${size === "small" ? "" : "xl:line-clamp-2 xl:text-2xl xl:whitespace-normal"}`}
        >
          {track?.url ? (
            <a href={track.url} target="_blank" rel="noreferrer" className="hover:text-accent">
              {title}
            </a>
          ) : (
            title
          )}
        </p>
        <p className="mt-1 truncate text-sm text-soft">{detail}</p>
        {track?.playedAt && <p className="mt-1 text-sm text-soft">{playedAgo(track.playedAt)}</p>}
      </div>
    </div>
  );
}

function describe(track: Track) {
  return {
    track,
    title: track.title,
    detail: [track.artist, track.album].filter(Boolean).join(", "),
  };
}

interface Props {
  track: Live<Track>;
  /** On wide screens, fills the space the game card leaves when no game is running. */
  roomy: boolean;
  className?: string;
}

export function NowPlaying({ track, roomy, className = "" }: Props) {
  const current = track.state === "ready" ? track.value : null;
  const previous = roomy ? current?.previous : undefined;
  const [idleTitle, idleDetail] = idleText(track);
  const heading = !current ? "Listening" : current.live ? "Listening now" : "Last played";

  return (
    <Tile className={`flex flex-col gap-4 ${className}`}>
      <h2 className="flex items-center gap-2 text-sm text-soft">
        <Headphones size={18} aria-hidden="true" />
        {heading}
      </h2>
      <Song
        {...(current ? describe(current) : { title: idleTitle, detail: idleDetail })}
        size={previous ? "medium" : roomy ? "large" : "small"}
      />
      {previous && (
        <Song
          {...describe(previous)}
          size="medium"
          className="border-t border-line pt-4 max-lg:hidden"
        />
      )}
    </Tile>
  );
}
