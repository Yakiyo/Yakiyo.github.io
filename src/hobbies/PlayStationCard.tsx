import { useState } from "react";
import { live } from "../data";

/** Drawn and kept current by PlatPrices, so there is no PlayStation login to renew. */
export function PlayStationCard() {
  const [failed, setFailed] = useState(false);
  const { cardUrl, profileUrl } = live.platprices;
  if (!cardUrl || failed) return null;

  return (
    <a
      href={profileUrl}
      target="_blank"
      rel="noreferrer"
      className="tile shrink-0 overflow-hidden rounded-2xl"
    >
      {/* On wide screens the picture's height also sets the height of the tile beside it. */}
      <img
        src={cardUrl}
        alt="PlayStation trophy counts and completion"
        width={600}
        height={140}
        className="h-auto w-full lg:h-[6.25rem] lg:w-auto xl:h-30"
        onError={() => setFailed(true)}
      />
    </a>
  );
}
