import { MapPin } from "lucide-react";
import { profile } from "../data";
import { Tile } from "./Tile";
import { useNow } from "./useNow";

const format = new Intl.DateTimeFormat("en-GB", {
  timeZone: profile.timeZone,
  hour: "2-digit",
  minute: "2-digit",
});

export function LocalTime({ className = "" }: { className?: string }) {
  return (
    <Tile className={`flex items-center justify-between gap-4 ${className}`}>
      <h2 className="flex items-center gap-2 text-sm text-soft">
        <MapPin size={18} aria-hidden="true" />
        {profile.location}
      </h2>
      <p className="font-display text-2xl leading-none font-semibold tabular-nums xl:text-3xl">
        <span className="sr-only">Local time </span>
        {format.format(useNow(1_000))}
      </p>
    </Tile>
  );
}
