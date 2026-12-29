import { profile } from "../data";
import { tileClass } from "./Tile";

export function Contact({ className = "" }: { className?: string }) {
  return (
    <section
      id="contact"
      className={`${tileClass} [--lift:1.006] flex scroll-mt-4 flex-wrap items-end justify-between gap-6 sm:p-8 ${className}`}
    >
      <div>
        <h2 className="font-display text-2xl font-semibold">Get in touch</h2>
        <p className="mt-2 max-w-md leading-relaxed text-soft">
          I'm open to internships, project collaborations and interesting conversations.
        </p>
      </div>
      <a
        href={`mailto:${profile.email}`}
        className="font-semibold text-accent underline decoration-1 underline-offset-4 hover:decoration-2"
      >
        {profile.email}
      </a>
    </section>
  );
}
