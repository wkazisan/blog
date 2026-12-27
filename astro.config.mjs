// @ts-check
import { defineConfig } from "astro/config";
import sitemap from "@astrojs/sitemap";
import tailwindcss from "@tailwindcss/vite";
import { readdirSync, readFileSync } from "node:fs";

// Accurate sitemap lastmod + topic counts, parsed from post frontmatter.
const postMeta = [];
for (const f of readdirSync(new URL("./src/content/blog/", import.meta.url))) {
  if (!f.endsWith(".md")) continue;
  const src = readFileSync(new URL(`./src/content/blog/${f}`, import.meta.url), "utf8");
  const fm = src.split("---")[1] ?? "";
  if (/^draft:\s*true/m.test(fm)) continue;
  const date = fm.match(/^date:\s*(\S+)/m)?.[1];
  const updated = fm.match(/^updated:\s*(\S+)/m)?.[1];
  const tags = [...(fm.match(/^tags:\s*\[(.*)\]/m)?.[1] ?? "").matchAll(/"([^"]+)"/g)].map((m) => m[1]);
  if (date) postMeta.push({ slug: f.replace(/\.md$/, ""), lastmod: updated ?? date, tags });
}
const topicCount = {};
for (const p of postMeta) for (const t of p.tags) topicCount[t] = (topicCount[t] ?? 0) + 1;
const lastmodFor = (url) => {
  const path = new URL(url).pathname;
  const post = postMeta.find((p) => path === `/blog/${p.slug}/`);
  if (post) return post.lastmod;
  const topic = path.match(/^\/topics\/([^/]+)\/$/)?.[1];
  const pool = topic ? postMeta.filter((p) => p.tags.includes(topic)) : postMeta;
  return pool.map((p) => p.lastmod).sort().at(-1);
};

// Final: root base at wkazisan.ami.bd (src/data/seo.ts PREVIEW_NOINDEX = false).
// CMS desk and Numbers keep their own noindex.
export default defineConfig({
  site: "https://wkazisan.ami.bd",
  base: "/",
  output: "static",
  compressHTML: true,
  prefetch: { prefetchAll: true, defaultStrategy: "hover" },
  trailingSlash: "always",
  integrations: [sitemap({
    filter: (page) => {
      if (page.includes("desk-3eef6cad7570")) return false;
      const path = new URL(page).pathname;
      if (["/numbers/", "/search/", "/sitemaps/"].includes(path)) return false;
      const topic = path.match(/^\/topics\/([^/]+)\/$/)?.[1];
      if (topic && (topicCount[topic] ?? 0) < 2) return false;
      return true;
    },
    serialize: (item) => ({ ...item, lastmod: lastmodFor(item.url) }),
  })],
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
        "verilog", "vhdl", "asm",
        "ruby", "r", "lua", "solidity", "docker", "toml", "ini", "graphql",
      ],
      langAlias: {
        st: "pascal", structuredtext: "pascal", ladder: "text", fbd: "text",
        assembly: "asm",
        arduino: "cpp", gcode: "text", ts: "typescript", js: "javascript",
        py: "python", sh: "bash", shell: "bash", cs: "csharp", kt: "kotlin",
        yml: "yaml", plaintext: "text",
        golang: "go", rb: "ruby", flutter: "dart", ps1: "powershell",
        dockerfile: "docker", gql: "graphql",
      },
    },
  },
});
