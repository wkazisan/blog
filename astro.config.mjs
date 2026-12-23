// @ts-check
import { defineConfig } from "astro/config";
import sitemap from "@astrojs/sitemap";
import tailwindcss from "@tailwindcss/vite";

// PREVIEW: base /blog + noindex (src/data/seo.ts PREVIEW_NOINDEX).
// At final launch flip PREVIEW_NOINDEX, base and site together.
export default defineConfig({
  site: "https://wkazisan.pro.bd",
  base: "/blog",
  output: "static",
  compressHTML: true,
  prefetch: { prefetchAll: true, defaultStrategy: "hover" },
  integrations: [sitemap({ filter: (page) => !page.includes("desk-3eef6cad7570") && !page.includes("/numbers") })],
  vite: { plugins: [tailwindcss()] },
  markdown: {
    shikiConfig: {
      theme: "night-owl",
      langs: ["c", "cpp", "python", "javascript", "typescript", "html", "css", "bash", "json", "yaml", "sql", "rust", "matlab", "pascal", "text"],
      langAlias: { st: "pascal", arduino: "cpp", gcode: "text" },
    },
  },
});
