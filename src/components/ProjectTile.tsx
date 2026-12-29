import { ArrowUpRight, Star } from "lucide-react";
import { profile, type Project } from "../data";

interface Props {
  project: Project;
  large: boolean;
  className?: string;
}

/** A tile on larger screens, a divided list row on phones. */
export function ProjectTile({ project, large, className = "" }: Props) {
  return (
    <a
      href={`${profile.github}/${project.name}`}
      target="_blank"
      rel="noreferrer"
      className={`tile group flex min-w-0 flex-col justify-between gap-3 border-t border-line py-5 transition-colors hover:border-accent md:gap-8 md:rounded-2xl md:border md:bg-tile md:p-6 ${className}`}
    >
      <div>
        <h3
          className={`flex items-start justify-between font-display text-xl font-semibold ${large ? "md:text-3xl" : "md:text-2xl"}`}
        >
          {project.name}
          <ArrowUpRight
            size={20}
            aria-hidden="true"
            className="text-soft transition-colors group-hover:text-accent"
          />
        </h3>
        <p
          className={`mt-2 max-w-prose leading-relaxed text-soft ${large ? "xl:text-lg xl:leading-relaxed" : ""}`}
        >
          {project.description}
        </p>
      </div>
      <p className="flex items-center gap-4 text-sm text-soft">
        {project.language}
        <span className="flex items-center gap-1">
          <Star size={14} aria-hidden="true" />
          {project.stars}
          <span className="sr-only"> stars</span>
        </span>
      </p>
    </a>
  );
}
