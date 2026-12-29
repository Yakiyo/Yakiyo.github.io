import { ArrowUpRight, Star } from "lucide-react";
import repos, { type Repo } from "virtual:pinned-repos";
import { profile } from "../data";

/** A tile on larger screens, a divided list row on phones. */
function RepoCard({ repo }: { repo: Repo }) {
  return (
    <a
      href={repo.url}
      target="_blank"
      rel="noreferrer"
      className="tile group flex min-w-0 flex-col gap-4 border-t border-line py-5 hover:border-accent md:min-h-40 md:justify-between md:rounded-2xl md:border md:bg-tile md:p-6"
    >
      <div>
        <h3 className="flex items-start justify-between gap-4 font-display text-xl font-semibold md:text-2xl">
          <span className="min-w-0 wrap-anywhere">{repo.name}</span>
          <ArrowUpRight
            size={20}
            aria-hidden="true"
            className="mt-1 shrink-0 text-soft transition-colors group-hover:text-accent"
          />
        </h3>
        {repo.description && (
          <p className="mt-2 leading-relaxed text-soft">{repo.description}</p>
        )}
      </div>
      <p className="flex flex-wrap items-center gap-x-5 gap-y-1 text-sm text-soft">
        {repo.language && (
          <span className="flex items-center gap-2">
            <span
              aria-hidden="true"
              className="size-3 rounded-full bg-soft"
              style={{ backgroundColor: repo.language.color ?? undefined }}
            />
            {repo.language.name}
          </span>
        )}
        <span className="flex items-center gap-1">
          <Star size={14} aria-hidden="true" />
          {repo.stars}
          <span className="sr-only">{repo.stars === 1 ? " star" : " stars"}</span>
        </span>
        {repo.archived && <span>Archived</span>}
      </p>
    </a>
  );
}

/** Pinned repositories, most starred first, branching left and right off a centre line. */
export function Projects() {
  return (
    <section id="projects" className="scroll-mt-4 pt-12">
      <h2 className="pb-4 font-display text-2xl font-semibold md:pb-8 md:text-3xl">Projects</h2>

      <ol className="relative mx-auto max-w-6xl md:pb-10 md:before:absolute md:before:inset-y-0 md:before:left-1/2 md:before:w-0.5 md:before:-translate-x-1/2 md:before:rounded-full md:before:bg-line">
        {repos.map((repo, i) => {
          const left = i % 2 === 0;
          return (
            // Each item starts beside the end of the one before, so the two sides interlock.
            <li
              key={repo.url}
              className={`relative md:w-1/2 md:not-first:-mt-12 ${left ? "md:pr-10" : "md:ml-auto md:pl-10"}`}
            >
              <span
                aria-hidden="true"
                className={`absolute top-10 hidden h-0.5 w-10 bg-line md:block ${left ? "right-0" : "left-0"}`}
              />
              <span
                aria-hidden="true"
                className={`absolute top-10 hidden size-4 -translate-y-[7px] rounded-full border-4 border-page bg-accent md:block ${left ? "right-0 translate-x-1/2" : "left-0 -translate-x-1/2"}`}
              />
              <RepoCard repo={repo} />
            </li>
          );
        })}
      </ol>
      <div className="flex justify-center max-md:border-t max-md:border-line max-md:pt-6">
        <a
          href={`${profile.github}?tab=repositories`}
          target="_blank"
          rel="noreferrer"
          className="flex items-center gap-2 rounded-lg border border-line bg-tile px-4 py-2 text-sm font-semibold transition-colors hover:border-accent hover:text-accent"
        >
          See all repos
          <ArrowUpRight size={16} aria-hidden="true" />
        </a>
      </div>
    </section>
  );
}
