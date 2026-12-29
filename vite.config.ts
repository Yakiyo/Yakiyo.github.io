import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { marked } from "marked";
import { defineConfig, type Plugin } from "vite";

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
  plugins: [markdown(), react(), tailwindcss()],
});
