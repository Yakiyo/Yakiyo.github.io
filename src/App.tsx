import { ActivityCard } from "./components/ActivityCard";
import { Contact } from "./components/Contact";
import { HobbiesLink } from "./components/HobbiesLink";
import { Intro } from "./components/Intro";
import { Layout } from "./components/Layout";
import { LocalTime } from "./components/LocalTime";
import { NowPlaying } from "./components/NowPlaying";
import { Projects } from "./components/Projects";
import { usePresence } from "./presence/usePresence";

export function App() {
  const presence = usePresence();
  const activity = presence.activity.state === "ready" ? presence.activity.value : null;

  return (
    <Layout
      nav={
        <>
          <a href="#projects" className="hover:text-ink">
            Projects
          </a>
          <a href="#contact" className="hover:text-ink">
            Contact
          </a>
        </>
      }
    >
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
      <HobbiesLink className="mt-8 md:mt-12" />
      <Contact className="mt-3 md:mt-4" />
    </Layout>
  );
}
