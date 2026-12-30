import { Layout } from "../components/Layout";
import { live } from "../data";
import { anilistLabels, loadAnilist } from "./anilist";
import { PlayStation } from "./PlayStation";
import { DataSection } from "./Section";
import { loadSteam, steamLabels } from "./steam";
import { useLoad } from "./useLoad";

function Steam() {
  return <DataSection id="steam" title="Steam" data={useLoad(loadSteam)} labels={steamLabels} />;
}

function AniList() {
  return (
    <DataSection id="anilist" title="AniList" data={useLoad(loadAnilist)} labels={anilistLabels} />
  );
}

export function HobbiesPage() {
  return (
    <Layout
      nav={
        <a href="/" className="hover:text-ink">
          Home
        </a>
      }
    >
      <h1 className="pt-8 font-display text-4xl font-semibold tracking-tight md:text-6xl">
        Games and anime
      </h1>
      <p className="mt-4 text-lg text-soft">What I've been playing, watching and reading.</p>

      {live.platprices.cards.length > 0 && <PlayStation />}
      {live.workerUrl && <Steam />}
      {live.anilistUserId > 0 && <AniList />}
    </Layout>
  );
}
