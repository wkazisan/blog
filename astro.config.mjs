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
      // Build-time highlighting only (no runtime JS). Every language the
      // CMS code-block picker offers must be listed here.
      langs: [
        "rust", "java", "typescript", "javascript", "python", "c", "cpp",
        "csharp", "go", "php", "kotlin", "swift", "dart", "sql", "bash",
        "powershell", "html", "css", "json", "yaml", "matlab", "pascal", "text",
      ],
      langAlias: {
        st: "pascal", structuredtext: "pascal", ladder: "text",
        arduino: "cpp", gcode: "text", ts: "typescript", js: "javascript",
        py: "python", sh: "bash", shell: "bash", cs: "csharp", kt: "kotlin",
        yml: "yaml", plaintext: "text",
      },
    },
  },
});
