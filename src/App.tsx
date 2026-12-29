import { Contact } from "./components/Contact";
import { GameCard } from "./components/GameCard";
import { Intro } from "./components/Intro";
import { LocalTime } from "./components/LocalTime";
import { NowPlaying } from "./components/NowPlaying";
import { ProjectTile } from "./components/ProjectTile";
import { ThemeToggle } from "./components/ThemeToggle";
import { profile, projects } from "./data";
import { usePresence } from "./presence/usePresence";

export function App() {
  const presence = usePresence();
  const game = presence.game.state === "ready" ? presence.game.value : null;

  return (
    <div className="mx-auto max-w-[110rem] px-5 pb-10 md:px-8 xl:px-12">
      <header className="flex items-center justify-between py-5">
        <span className="font-display text-lg font-semibold">{profile.handle}</span>
        <nav className="flex items-center gap-5 text-sm text-soft">
          <a href="#projects" className="hover:text-ink">
            Projects
          </a>
          <a href="#contact" className="hover:text-ink">
            Contact
          </a>
          <ThemeToggle />
        </nav>
      </header>

      <main>
        <div className="grid gap-3 md:gap-4 lg:min-h-[32rem] lg:grid-cols-[minmax(0,2fr)_minmax(20rem,1fr)]">
          <Intro />
          {/* The music card takes the game card's space whenever no game is running. */}
          <div className="flex min-w-0 flex-col gap-3 md:gap-4">
            <NowPlaying track={presence.track} roomy={!game} className="lg:flex-1" />
            {game && <GameCard game={game} className="lg:flex-1" />}
            <LocalTime />
          </div>
        </div>

        <section id="projects" className="scroll-mt-4 pt-12">
          <div className="flex items-baseline justify-between pb-4">
            <h2 className="font-display text-2xl font-semibold md:text-3xl">Projects</h2>
            <a
              href={`${profile.github}?tab=repositories`}
              target="_blank"
              rel="noreferrer"
              className="text-sm text-soft hover:text-ink"
            >
              All repositories
            </a>
          </div>
          <div className="grid md:grid-cols-6 md:gap-4">
            {projects.map((project, i) => (
              <ProjectTile
                key={project.name}
                project={project}
                large={i < 2}
                className={i < 2 ? "md:col-span-3" : "md:col-span-2"}
              />
            ))}
          </div>
        </section>

        <Contact className="mt-8 md:mt-12" />
      </main>
    </div>
  );
}
