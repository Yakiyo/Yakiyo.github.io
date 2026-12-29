import { Gamepad2 } from "lucide-react";
import type { Game } from "../presence/types";
import { Cover } from "./Cover";
import { Tile } from "./Tile";

function elapsed(since: number): string {
  const minutes = Math.max(0, Math.floor((Date.now() - since) / 60_000));
  const hours = Math.floor(minutes / 60);
  return `${hours > 0 ? `${hours}h ${minutes % 60}m` : `${minutes}m`} this session`;
}

/** Only rendered when a game was running as the page loaded. */
export function GameCard({ game, className = "" }: { game: Game; className?: string }) {
  return (
    <Tile className={`flex flex-col gap-4 ${className}`}>
      <h2 className="flex items-center gap-2 text-sm text-soft">
        <Gamepad2 size={18} aria-hidden="true" />
        Playing now
      </h2>
      <div className="flex items-center gap-4">
        <Cover src={game.art} fallback={<Gamepad2 size={32} aria-hidden="true" />} />
        <div className="min-w-0 flex-1">
          <p className="line-clamp-2 font-display text-xl leading-tight font-semibold">
            {game.name}
          </p>
          {game.detail && <p className="mt-1 truncate text-sm text-soft">{game.detail}</p>}
          {game.startedAt && (
            <p className="mt-1 text-sm text-soft">{elapsed(game.startedAt)}</p>
          )}
        </div>
      </div>
    </Tile>
  );
}
