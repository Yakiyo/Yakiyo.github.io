import { Headphones, Music } from "lucide-react";
import type { Live, Track } from "../presence/types";
import { Cover } from "./Cover";
import { Tile } from "./Tile";
import { useNow } from "./useNow";

function clock(ms: number): string {
  const seconds = Math.floor(ms / 1000);
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;
}

function Progress({ start, end }: { start: number; end: number }) {
  const total = end - start;
  const elapsed = Math.min(Math.max(useNow(1_000) - start, 0), total);
  return (
    <div className="flex items-center gap-3 text-xs text-soft tabular-nums">
      <span>{clock(elapsed)}</span>
      <div className="h-1 flex-1 overflow-hidden rounded-full bg-line">
        <div className="h-full bg-accent" style={{ width: `${(elapsed / total) * 100}%` }} />
      </div>
      <span>{clock(total)}</span>
    </div>
  );
}

const relative = new Intl.RelativeTimeFormat("en", { numeric: "auto" });

function PlayedAgo({ at }: { at: number }) {
  const minutes = Math.round((useNow(30_000) - at) / 60_000);
  if (minutes < 1) return <>Just now</>;
  if (minutes < 60) return <>{relative.format(-minutes, "minute")}</>;
  if (minutes < 60 * 24) return <>{relative.format(-Math.round(minutes / 60), "hour")}</>;
  return <>{relative.format(-Math.round(minutes / 1440), "day")}</>;
}

function idleText(track: Live<Track>): [string, string] {
  if (track.state === "loading") return ["Checking", "Looking for the current song"];
  if (track.state === "unavailable") return ["No signal", "Music status is unavailable right now"];
  return ["Nothing playing", "It's quiet right now"];
}

interface Props {
  track: Live<Track>;
  /** Gives the card larger artwork on wide screens when it has the space to itself. */
  roomy: boolean;
  className?: string;
}

export function NowPlaying({ track, roomy, className = "" }: Props) {
  const current = track.state === "ready" ? track.value : null;
  const [title, detail] = current
    ? [current.title, [current.artist, current.album].filter(Boolean).join(", ")]
    : idleText(track);
  const heading = !current ? "Listening" : current.live ? "Listening now" : "Last played";

  return (
    <Tile className={`flex flex-col gap-4 ${className}`}>
      <h2 className="flex items-center gap-2 text-sm text-soft">
        <Headphones size={18} aria-hidden="true" />
        {heading}
      </h2>
      <div className={`flex flex-1 items-center gap-4 ${roomy ? "xl:gap-6" : ""}`}>
        <Cover
          src={current?.art}
          fallback={<Music size={32} aria-hidden="true" />}
          className={roomy ? "size-20 xl:size-40" : "size-20"}
        />
        <div className="min-w-0 flex-1">
          <p
            className={`font-display text-xl leading-tight font-semibold ${roomy ? "truncate xl:line-clamp-3 xl:text-2xl xl:whitespace-normal" : "truncate"}`}
          >
            {current?.url ? (
              <a href={current.url} target="_blank" rel="noreferrer" className="hover:text-accent">
                {title}
              </a>
            ) : (
              title
            )}
          </p>
          <p className="mt-1 truncate text-sm text-soft">{detail}</p>
          <div className="mt-2 h-4 text-xs leading-4 text-soft">
            {current?.live && current.startedAt && current.endsAt ? (
              <Progress start={current.startedAt} end={current.endsAt} />
            ) : current?.playedAt ? (
              <PlayedAgo at={current.playedAt} />
            ) : null}
          </div>
        </div>
      </div>
    </Tile>
  );
}
