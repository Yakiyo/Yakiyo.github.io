/** Rendered by the markdown plugin in vite.config.ts. */
declare module "*.md" {
  const html: string;
  export default html;
}

/** Provided by vite/pinned-repos.ts, most starred first. */
declare module "virtual:pinned-repos" {
  export interface Repo {
    name: string;
    url: string;
    description: string | null;
    stars: number;
    archived: boolean;
    language: { name: string; color: string | null } | null;
  }
  const repos: Repo[];
  export default repos;
}
