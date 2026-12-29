import { ActivityCard } from "./components/ActivityCard";
import { Contact } from "./components/Contact";
import { Intro } from "./components/Intro";
import { LocalTime } from "./components/LocalTime";
import { NowPlaying } from "./components/NowPlaying";
import { Projects } from "./components/Projects";
import { ThemeToggle } from "./components/ThemeToggle";
import { profile } from "./data";
import { usePresence } from "./presence/usePresence";

export function App() {
  const presence = usePresence();
  const activity = presence.activity.state === "ready" ? presence.activity.value : null;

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
          {/* The music card takes the activity card's space whenever it is hidden. */}
          <div className="flex min-w-0 flex-col gap-3 md:gap-4">
            <NowPlaying track={presence.track} roomy={!activity} className="lg:flex-1" />
            {activity && <ActivityCard activity={activity} className="lg:flex-1" />}
            <LocalTime />
          </div>
        </div>

        <Projects />
        <Contact className="mt-8 md:mt-12" />
      </main>
    </div>
  );
}
