import { useState } from "react";
import { live } from "../data";
import { Section } from "./Section";

/** Pictures drawn and kept current by PlatPrices, so there is no PlayStation login to renew. */
export function PlayStation() {
  const [failed, setFailed] = useState<string[]>([]);
  const cards = live.platprices.cards.filter((card) => !failed.includes(card.src));

  return (
    <Section id="playstation" title="PlayStation">
      {cards.length > 0 ? (
        <div className="flex flex-wrap items-start gap-3 md:gap-4">
          {cards.map((card) => (
            <a
              key={card.src}
              href={live.platprices.profileUrl}
              target="_blank"
              rel="noreferrer"
              className="tile max-w-full"
            >
              <img
                src={card.src}
                alt={card.alt}
                className="max-w-full"
                onError={() => setFailed((sources) => [...sources, card.src])}
              />
            </a>
          ))}
        </div>
      ) : (
        <p className="text-soft">PlayStation is unavailable right now.</p>
      )}
    </Section>
  );
}
