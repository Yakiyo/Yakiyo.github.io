import { Mail } from "lucide-react";
import introHtml from "../../content/intro.md";
import { profile } from "../data";
import { GitHubIcon } from "./BrandIcons";
import { DiscordButton } from "./DiscordButton";

/** A tile on larger screens, plain text on phones. */
export function Intro({ className = "" }: { className?: string }) {
  return (
    <section
      className={`tile [--lift:1.01] flex min-w-0 flex-col justify-between gap-8 py-4 md:rounded-2xl md:border md:border-line md:bg-tile md:p-8 xl:p-12 ${className}`}
    >
      <div className="intro" dangerouslySetInnerHTML={{ __html: introHtml }} />
      <div className="flex flex-wrap gap-2 text-sm font-semibold sm:gap-3 sm:text-base">
        <a
          href={profile.github}
          target="_blank"
          rel="noreferrer"
          className="flex items-center gap-2 rounded-lg bg-accent px-3 py-3 sm:px-5 text-on-accent hover:opacity-90"
        >
          <GitHubIcon />
          GitHub
        </a>
        <DiscordButton />
        <a
          href={`mailto:${profile.email}`}
          className="flex items-center gap-2 rounded-lg border border-line px-3 py-3 sm:px-5 hover:border-soft"
        >
          <Mail size={18} aria-hidden="true" />
          Email
        </a>
      </div>
    </section>
  );
}
