import { ArrowRight } from "lucide-react";
import { tileClass } from "./Tile";

/** Opens the games and anime page. The trailing slash matches its folder on GitHub Pages. */
export function HobbiesLink({ className = "" }: { className?: string }) {
  return (
    <a
      href="/hobbies/"
      className={`${tileClass} group [--lift:1.006] flex items-center justify-between gap-6 hover:border-accent sm:p-8 ${className}`}
    >
      <span>
        <span className="block font-display text-2xl font-semibold">Games and anime</span>
        <span className="mt-2 block leading-relaxed text-soft">
          What I've been playing, watching and reading.
        </span>
      </span>
      <ArrowRight
        size={24}
        aria-hidden="true"
        className="shrink-0 text-soft transition-colors group-hover:text-accent"
      />
    </a>
  );
}
