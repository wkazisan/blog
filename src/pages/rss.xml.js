import { getCollection } from "astro:content";

const SITE = "https://wkazisan.pro.bd/blog";
const esc = (s = "") =>
  String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const cdata = (s = "") => `<![CDATA[${String(s).replace(/\]\]>/g, "]]]]><![CDATA[>")}]]>`;

function mdToHtml(md = "") {
  const inline = (s) =>
    esc(s)
      .replace(/!\[([^\]]*)\]\(([^)]+)\)/g, '<img src="$2" alt="$1" />')
      .replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2">$1</a>')
      .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>")
      .replace(/(^|[^*])\*([^*\n]+)\*/g, "$1<em>$2</em>")
      .replace(/`([^`]+)`/g, "<code>$1</code>");
  const out = [];
  let list = null;
  for (const raw of md.split(/\r?\n/)) {
    const line = raw.trim();
    if (!line) { if (list) { out.push(`</${list}>`); list = null; } continue; }
    const h = line.match(/^(#{1,4})\s+(.*)/);
    const li = line.match(/^[-*]\s+(.*)/);
    const ol = line.match(/^\d+[.)]\s+(.*)/);
    if (h) { if (list) { out.push(`</${list}>`); list = null; } out.push(`<h${h[1].length + 1}>${inline(h[2])}</h${h[1].length + 1}>`); }
    else if (li || ol) {
      const kind = li ? "ul" : "ol";
      if (list !== kind) { if (list) out.push(`</${list}>`); out.push(`<${kind}>`); list = kind; }
      out.push(`<li>${inline((li || ol)[1])}</li>`);
    } else if (line.startsWith("> ")) { if (list) { out.push(`</${list}>`); list = null; } out.push(`<blockquote>${inline(line.slice(2))}</blockquote>`); }
    else { if (list) { out.push(`</${list}>`); list = null; } out.push(`<p>${inline(line)}</p>`); }
  }
  if (list) out.push(`</${list}>`);
  return out.join("\n");
}

const mime = (url = "") =>
  url.endsWith(".png") ? "image/png" : url.endsWith(".webp") ? "image/webp" : url.endsWith(".gif") ? "image/gif" : "image/jpeg";

export async function GET() {
  const posts = (await getCollection("blog", ({ data }) => !data.draft && data.date <= new Date())).sort(
    (a, b) => b.data.date.valueOf() - a.data.date.valueOf(),
  );
  const now = new Date();
  const items = posts
    .map((post) => {
      const link = `${SITE}/blog/${post.id}/`;
      const cats = [post.data.section, ...post.data.tags]
        .map((c) => `      <category>${esc(c)}</category>`)
        .join("\n");
      const cover = post.data.cover
        ? `\n      <enclosure url="${esc(post.data.cover)}" type="${mime(post.data.cover)}" length="0" />\n      <media:content url="${esc(post.data.cover)}" medium="image" type="${mime(post.data.cover)}" />`
        : "";
      return `    <item>
      <title>${esc(post.data.title)}</title>
      <link>${link}</link>
      <guid isPermaLink="true">${link}</guid>
      <pubDate>${post.data.date.toUTCString()}</pubDate>
      <author>wkazisan@gmail.com (Ahmed Zisan)</author>
      <dc:creator>${cdata("Waiz Kuruni Ahmed Zisan")}</dc:creator>
${cats}
      <description>${esc(post.data.description)}</description>
      <content:encoded>${cdata(mdToHtml(post.body ?? ""))}</content:encoded>${cover}
    </item>`;
    })
    .join("\n");

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom" xmlns:content="http://purl.org/rss/1.0/modules/content/" xmlns:dc="http://purl.org/dc/elements/1.1/" xmlns:media="http://search.yahoo.com/mrss/">
  <channel>
    <title>Ahmed Zisan — Blog</title>
    <link>${SITE}/</link>
    <atom:link href="${SITE}/rss.xml" rel="self" type="application/rss+xml" />
    <description>Notebook of Waiz Kuruni Ahmed Zisan (Ahmed Zisan): industrial automation, PLC, VFD, HMI, WattWise, poetry and personal notes from Bangladesh.</description>
    <language>en-bd</language>
    <copyright>Copyright ${now.getFullYear()} Waiz Kuruni Ahmed Zisan</copyright>
    <managingEditor>wkazisan@gmail.com (Ahmed Zisan)</managingEditor>
    <webMaster>wkazisan@gmail.com (Ahmed Zisan)</webMaster>
    <lastBuildDate>${now.toUTCString()}</lastBuildDate>
    <generator>Astro</generator>
    <image>
      <url>https://github.com/wkazisan.png?size=144</url>
      <title>Ahmed Zisan — Blog</title>
      <link>${SITE}/</link>
    </image>
${items}
  </channel>
</rss>
`;
  return new Response(xml, { headers: { "Content-Type": "application/rss+xml; charset=utf-8" } });
}
