import { execFile } from "node:child_process";
import { promisify } from "node:util";
import type { Plugin } from "vite";

const MODULE = "virtual:pinned-repos";
const RESOLVED = `\0${MODULE}`;

const QUERY = `query ($login: String!) {
  user(login: $login) {
    pinnedItems(first: 6, types: REPOSITORY) {
      nodes {
        ... on Repository {
          name
          url
          description
          stargazerCount
          isPrivate
          isArchived
          primaryLanguage { name color }
        }
      }
    }
  }
}`;

interface Node {
  name: string;
  url: string;
  description: string | null;
  stargazerCount: number;
  isPrivate: boolean;
  isArchived: boolean;
  primaryLanguage: { name: string; color: string | null } | null;
}

/** GitHub only lists pins to signed-in callers, so this goes through the GitHub CLI's login. */
async function fetchPinned(login: string) {
  const { stdout } = await promisify(execFile)(
    "gh",
    ["api", "graphql", "-f", `query=${QUERY}`, "-f", `login=${login}`],
    { timeout: 20_000 },
  );
  const nodes: Node[] = JSON.parse(stdout).data.user.pinnedItems.nodes;
  const repos = nodes
    .filter((repo) => !repo.isPrivate)
    .sort((a, b) => b.stargazerCount - a.stargazerCount)
    .map((repo) => ({
      name: repo.name,
      url: repo.url,
      description: repo.description,
      stars: repo.stargazerCount,
      archived: repo.isArchived,
      language: repo.primaryLanguage,
    }));
  if (repos.length === 0) throw new Error(`${login} has no pinned repositories`);
  return repos;
}

/**
 * Provides the user's pinned repositories, most starred first, as they are when
 * the site is built. A failed lookup stops a build, so a broken list is never
 * deployed, but only empties the list in development.
 */
export function pinnedRepos(login: string): Plugin {
  let building = false;
  return {
    name: "pinned-repos",
    configResolved(config) {
      building = config.command === "build";
    },
    resolveId(id) {
      return id === MODULE ? RESOLVED : undefined;
    },
    async load(id) {
      if (id !== RESOLVED) return;
      try {
        return `export default ${JSON.stringify(await fetchPinned(login))}`;
      } catch (error) {
        const reason = error instanceof Error ? error.message : String(error);
        const message = `Could not load pinned repositories. Is the GitHub CLI installed and signed in (gh auth login)?\n${reason}`;
        if (building) this.error(message);
        this.warn(message);
        return "export default []";
      }
    },
  };
}
