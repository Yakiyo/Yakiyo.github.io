import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { marked } from "marked";
import { defineConfig, type Plugin } from "vite";
import { profile } from "./src/data.ts";
import { pinnedRepos } from "./vite/pinned-repos.ts";

/** Turns imported .md files into HTML strings at build time, so no parser is shipped. */
function markdown(): Plugin {
  return {
    name: "markdown",
    enforce: "pre",
    async transform(source, id) {
      if (!id.endsWith(".md")) return;
      const html = await marked.parse(source);
      return { code: `export default ${JSON.stringify(html)}`, map: null };
    },
  };
}

export default defineConfig({
  base: "/",
  // Every page needs its HTML file listed here to be part of the build.
  build: { rolldownOptions: { input: ["index.html", "hobbies/index.html"] } },
  plugins: [
    markdown(),
    pinnedRepos(new URL(profile.github).pathname.slice(1)),
    react(),
    tailwindcss(),
  ],
});
