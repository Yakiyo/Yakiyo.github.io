import { CodeXml, Gamepad2 } from "lucide-react";
import type { Activity } from "../presence/types";
import { Cover } from "./Cover";
import { Tile } from "./Tile";

function elapsed(since: number): string {
  const minutes = Math.max(0, Math.floor((Date.now() - since) / 60_000));
  const hours = Math.floor(minutes / 60);
  return `${hours > 0 ? `${hours}h ${minutes % 60}m` : `${minutes}m`} this session`;
}

const kinds = {
  game: { heading: "Playing now", Icon: Gamepad2 },
  coding: { heading: "Coding now", Icon: CodeXml },
};

interface Props {
  activity: Activity;
  className?: string;
}

/** Only rendered when a game or code editor was open as the page loaded. */
export function ActivityCard({ activity, className = "" }: Props) {
  const { heading, Icon } = kinds[activity.kind];

  return (
    <Tile className={`flex flex-col gap-4 ${className}`}>
      <h2 className="flex items-center gap-2 text-sm text-soft">
        <Icon size={18} aria-hidden="true" />
        {heading}
      </h2>
      <div className="flex items-center gap-4">
        <Cover src={activity.art} fallback={<Icon size={32} aria-hidden="true" />} />
        <div className="min-w-0 flex-1">
          <p className="line-clamp-2 font-display text-xl leading-tight font-semibold">
            {activity.name}
          </p>
          {activity.detail && <p className="mt-1 truncate text-sm text-soft">{activity.detail}</p>}
          {activity.startedAt && (
            <p className="mt-1 text-sm text-soft">{elapsed(activity.startedAt)}</p>
          )}
        </div>
      </div>
    </Tile>
  );
}
