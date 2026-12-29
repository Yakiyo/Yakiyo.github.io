import { useEffect, useState } from "react";
import { profile } from "../data";
import { DiscordIcon } from "./BrandIcons";

const TOOLTIP_MS = 2_000;

/** Discord has no public profile links, so this copies the username instead. */
export function DiscordButton() {
  // A new object per click restarts the timer, even when the text is the same.
  const [tooltip, setTooltip] = useState<{ text: string }>();

  useEffect(() => {
    if (!tooltip) return;
    const timer = setTimeout(() => setTooltip(undefined), TOOLTIP_MS);
    return () => clearTimeout(timer);
  }, [tooltip]);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(profile.discord);
      setTooltip({ text: "Copied" });
    } catch {
      // Clipboard access can be blocked, so show the name to copy by hand.
      setTooltip({ text: profile.discord });
    }
  };

  return (
    <span className="relative flex">
      <button
        type="button"
        onClick={copy}
        aria-label="Discord, copy username"
        className="flex cursor-pointer items-center gap-2 rounded-lg bg-[#5865f2] px-3 py-3 text-white hover:opacity-90 sm:px-5"
      >
        <DiscordIcon />
        Discord
      </button>
      <span
        role="status"
        className={`pointer-events-none absolute bottom-full left-1/2 mb-2 -translate-x-1/2 rounded-md bg-ink px-3 py-1.5 text-sm whitespace-nowrap text-page transition-opacity ${tooltip ? "opacity-100" : "opacity-0"}`}
      >
        {tooltip?.text}
      </span>
    </span>
  );
}
