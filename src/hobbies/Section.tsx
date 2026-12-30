import type { ReactNode } from "react";
import { Cover } from "../components/Cover";
import { Tile } from "../components/Tile";
import type { Loaded } from "./useLoad";

const COVERS = 4;

const number = new Intl.NumberFormat("en", { maximumFractionDigits: 1 });

/** "1,234", or "7.5" for small values. */
export const formatNumber = (value: number) => number.format(value < 100 ? value : Math.round(value));

export interface Item {
  key: string | number;
  title: string;
  detail?: string;
  art?: string;
  url: string;
}

/** One data source: headline numbers above rows of covers. */
export interface SectionData {
  stats: { label: string; value: string }[];
  lists: { title: string; items: Item[]; empty: string }[];
}

export function Section({
  id,
  title,
  children,
}: {
  id: string;
  title: string;
  children: ReactNode;
}) {
  return (
    <section id={id} className="scroll-mt-4 pt-12">
      <h2 className="pb-4 font-display text-2xl font-semibold md:text-3xl">{title}</h2>
      {children}
    </section>
  );
}

function CoverLink({ item }: { item: Item }) {
  return (
    <li className="min-w-0">
      <a href={item.url} target="_blank" rel="noreferrer" className="group block">
        <Cover
          src={item.art}
          fallback={
            <span aria-hidden="true" className="p-2 text-center text-sm wrap-anywhere text-soft">
              {item.title}
            </span>
          }
          className="aspect-[2/3] w-full"
        />
        <span className="mt-2 line-clamp-2 text-sm leading-snug font-semibold group-hover:text-accent">
          {item.title}
        </span>
      </a>
      {item.detail && <p className="mt-0.5 text-sm text-soft">{item.detail}</p>}
    </li>
  );
}

const top = "flex flex-col gap-3 md:gap-4 lg:flex-row";
const row = "mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4";

/** `labels` holds the headings, so the layout does not move when the data arrives. */
export function DataSection({
  id,
  title,
  source = title,
  aside,
  data,
  labels,
}: {
  id: string;
  title: string;
  /** Named when the data can't be loaded. */
  source?: string;
  /** Goes beside the headline numbers, or below them on small screens. */
  aside?: ReactNode;
  data: Loaded<SectionData>;
  labels: { stats: string[]; lists: string[] };
}) {
  if (data.state === "unavailable") {
    return (
      <Section id={id} title={title}>
        <div className={top}>
          <Tile className="flex flex-1 items-center [--lift:1.006]">
            <p className="text-soft">{source} is unavailable right now.</p>
          </Tile>
          {aside}
        </div>
      </Section>
    );
  }

  const value = data.state === "ready" ? data.value : undefined;
  const stats = value?.stats ?? labels.stats.map((label) => ({ label, value: "–" }));
  const lists = value?.lists ?? labels.lists.map((title) => ({ title, items: [], empty: "" }));

  return (
    <Section id={id} title={title}>
      <div className={top}>
        <Tile className="flex flex-1 items-center [--lift:1.006]">
          <dl className="flex flex-wrap gap-x-10 gap-y-5">
            {stats.map((stat) => (
              <div key={stat.label} className="flex flex-col-reverse justify-end">
                <dt className="text-sm text-soft">{stat.label}</dt>
                <dd className="font-display text-3xl font-semibold">{stat.value}</dd>
              </div>
            ))}
          </dl>
        </Tile>
        {aside}
      </div>

      <div className="mt-3 grid gap-3 md:mt-4 md:gap-4 lg:grid-cols-2">
        {lists.map((list) => (
          <Tile key={list.title} className="[--lift:1.01]">
            <h3 className="font-semibold">{list.title}</h3>
            {!value ? (
              <div aria-hidden="true" className={row}>
                {Array.from({ length: COVERS }, (_, i) => (
                  <div key={i} className="aspect-[2/3] rounded-xl bg-line" />
                ))}
              </div>
            ) : list.items.length > 0 ? (
              <ul className={row}>
                {list.items.slice(0, COVERS).map((item) => (
                  <CoverLink key={item.key} item={item} />
                ))}
              </ul>
            ) : (
              <p className="mt-4 text-soft">{list.empty}</p>
            )}
          </Tile>
        ))}
      </div>
    </Section>
  );
}
