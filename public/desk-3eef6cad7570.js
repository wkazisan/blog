"use strict";
const REPO = "wkazisan/blog", BRANCH = "main";
const $ = (id) => document.getElementById(id);
let token = sessionStorage.getItem("wkazisan-cms-token") || "";
try {
  const saved = JSON.parse(localStorage.getItem("wkazisan-cms-auth") || "null");
  if (saved && saved.exp > Date.now()) token = saved.token;
  else if (saved) localStorage.removeItem("wkazisan-cms-auth");
} catch {}
let idleTimer = null;
function armIdle() {
  clearTimeout(idleTimer);
  if (!token || localStorage.getItem("wkazisan-cms-idle") === "off") return;
  idleTimer = setTimeout(() => { logoutNow(); alert("Auto-logged out after 30 minutes idle."); }, 30 * 60 * 1000);
}
["click", "keydown", "input"].forEach((ev) => document.addEventListener(ev, armIdle, { passive: true }));
function logoutNow() {
  localStorage.removeItem("wkazisan-cms-auth");
  sessionStorage.removeItem("wkazisan-cms-token");
  location.reload();
}
let posts = [], photos = [], editing = null; // {path, sha}
let selectedTags = [];
function renderSelectedTags() {
  $("tagChips").innerHTML = selectedTags.map((t, i) =>
    `<button type="button" data-remove-tag="${i}" title="Remove topic">#${t.replace(/</g, "&lt;")} ×</button>`).join("");
  document.querySelectorAll("[data-remove-tag]").forEach((b) => b.onclick = () => {
    selectedTags.splice(+b.dataset.removeTag, 1); renderSelectedTags();
  });
}
const slugifyTag = (s) => s.toLowerCase().trim().normalize("NFKD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "") || s.trim().toLowerCase();
function addTagsFromInput() {
  $("fTags").value.split(",").map(slugifyTag).filter(Boolean).forEach((t) => {
    if (!selectedTags.includes(t)) selectedTags.push(t);
  });
  $("fTags").value = ""; renderSelectedTags();
}

const msg = (t, err) => { const m = $("msg"); m.textContent = t; m.classList.toggle("err", !!err); };
async function api(path, opts = {}) {
  const r = await fetch("https://api.github.com" + path, {
    ...opts,
    headers: { Authorization: "Bearer " + token, Accept: "application/vnd.github+json", "Content-Type": "application/json", ...(opts.headers || {}) },
  });
  if (!r.ok) {
    let d = ""; try { d = (await r.json()).message || ""; } catch {}
    throw new Error(`GitHub ${r.status}: ${d || r.statusText}` + (r.status === 401 ? " — token wrong or expired, login again." : r.status === 403 ? " — token needs Contents: Read and write on wkazisan/blog." : ""));
  }
  return r.status === 204 ? null : r.json();
}
const b64encode = (str) => btoa(unescape(encodeURIComponent(str)));
const b64decode = (b64) => decodeURIComponent(escape(atob(b64.replace(/\n/g, ""))));
const slugify = (s) => s.toLowerCase().trim().replace(/[^\p{L}\p{N}]+/gu, "-").replace(/^-+|-+$/g, "") || "post-" + Date.now();

function parseFrontmatter(text) {
  const m = text.match(/^---\n([\s\S]*?)\n---\n?([\s\S]*)$/);
  if (!m) return { data: {}, body: text };
  const data = {};
  for (const line of m[1].split("\n")) {
    const i = line.indexOf(":"); if (i < 0) continue;
    const k = line.slice(0, i).trim(); let v = line.slice(i + 1).trim();
    if (v.startsWith("[") && v.endsWith("]")) v = v.slice(1, -1).split(",").map((x) => x.trim().replace(/^"|"$/g, "")).filter(Boolean);
    else if (v === "true" || v === "false") v = v === "true";
    else v = v.replace(/^"|"$/g, "");
    data[k] = v;
  }
  return { data, body: m[2] };
}

// ---- markdown <-> html (small, for this blog's posts) ----
function mdToHtml(md) {
  const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");
  const inline = (s) => esc(s)
    .replace(/!\[([^\]]*)\]\(([^)]+)\)/g, '<img src="$2" alt="$1">')
    .replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2">$1</a>')
    .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>")
    .replace(/~~([^~]+)~~/g, "<s>$1</s>")
    .replace(/(^|[^*])\*([^*\n]+)\*/g, "$1<em>$2</em>")
    .replace(/`([^`]+)`/g, "<code>$1</code>");
  const out = []; let list = null;
  md = md.replace(/```(\w*)\n([\s\S]*?)```/g, (m, lang, code) =>
    "\n\x01PRE:" + (lang || "text") + ":" + encodeURIComponent(code.replace(/\n$/, "")) + "\x01\n");
  for (const raw of md.split(/\r?\n/)) {
    const pre = raw.trim().match(/^\x01PRE:(\w*):(.*)\x01$/);
    if (pre) { if (list) { out.push(`</${list}>`); list = null; }
      out.push(`<pre data-lang="${pre[1]}"><code>${esc(decodeURIComponent(pre[2]))}</code></pre>`); continue; }
    const line = raw.trim();
    if (!line) { if (list) { out.push(`</${list}>`); list = null; } continue; }
    const h = line.match(/^(#{1,4})\s+(.*)/), li = line.match(/^[-*]\s+(.*)/), ol = line.match(/^\d+[.)]\s+(.*)/);
    if (h) { if (list) { out.push(`</${list}>`); list = null; } out.push(`<h${h[1].length + 1}>${inline(h[2])}</h${h[1].length + 1}>`); }
    else if (li || ol) { const k = li ? "ul" : "ol"; if (list !== k) { if (list) out.push(`</${list}>`); out.push(`<${k}>`); list = k; } out.push(`<li>${inline((li || ol)[1])}</li>`); }
    else if (/^(---|\*\*\*)$/.test(line)) { if (list) { out.push(`</${list}>`); list = null; } out.push("<hr>"); }
    else if (line.startsWith("> ")) { if (list) { out.push(`</${list}>`); list = null; } out.push(`<blockquote>${inline(line.slice(2))}</blockquote>`); }
    else { if (list) { out.push(`</${list}>`); list = null; } out.push(`<p>${inline(line)}</p>`); }
  }
  if (list) out.push(`</${list}>`);
  return out.join("\n");
}
function htmlToMd(node) {
  const walk = (n) => {
    if (n.nodeType === 3) return n.textContent;
    if (n.nodeType !== 1) return "";
    const inner = [...n.childNodes].map(walk).join("");
    switch (n.tagName) {
      case "BR": return "\n";
      case "STRONG": case "B": return `**${inner}**`;
      case "EM": case "I": return `*${inner}*`;
      case "S": case "STRIKE": case "DEL": return `~~${inner}~~`;
      case "HR": return "\n\n---\n\n";
      case "TABLE": { const rows=[...n.querySelectorAll("tr")].map(r=>[...r.children].map(c=>c.textContent.trim())); if(!rows.length) return ""; const head="| "+rows[0].join(" | ")+" |"; const sep="| "+rows[0].map(()=>"---").join(" | ")+" |"; const rest=rows.slice(1).map(r=>"| "+r.join(" | ")+" |"); return "\n\n"+[head,sep,...rest].join("\n")+"\n\n"; }
      case "PRE": return "\n\n```" + (n.dataset.lang || "text") + "\n" + n.textContent.replace(/\n$/, "") + "\n```\n\n";
      case "CODE": return "`" + inner + "`";
      case "A": return `[${inner}](${n.getAttribute("href") || ""})`;
      case "IMG": return `\n\n![${n.getAttribute("alt") || ""}](${n.getAttribute("src") || ""})\n\n`;
      case "H1": case "H2": return `\n\n## ${inner.trim()}\n\n`;
      case "H3": case "H4": return `\n\n### ${inner.trim()}\n\n`;
      case "BLOCKQUOTE": return "\n\n> " + inner.trim().replace(/\n/g, "\n> ") + "\n\n";
      case "LI": return `- ${inner.trim()}\n`;
      case "UL": case "OL": return "\n" + inner + "\n";
      case "P": case "DIV": return `\n\n${inner.trim()}\n\n`;
      default: return inner;
    }
  };
  return walk(node).replace(/\n{3,}/g, "\n\n").trim() + "\n";
}

// ---- load ----
async function loadAll() {
  msg("Loading from GitHub…");
  const tree = await api(`/repos/${REPO}/git/trees/${BRANCH}?recursive=1`);
  const files = tree.tree.filter((f) => f.type === "blob");
  const read = async (f) => {
    const c = await api(`/repos/${REPO}/contents/${f.path}?ref=${BRANCH}`);
    return { path: f.path, sha: c.sha, ...parseFrontmatter(b64decode(c.content)) };
  };
  posts = await Promise.all(files.filter((f) => f.path.startsWith("src/content/blog/") && f.path.endsWith(".md")).map(read));
  photos = await Promise.all(files.filter((f) => f.path.startsWith("src/content/gallery/") && f.path.endsWith(".md")).map(read));
  posts.sort((a, b) => String(b.data.date).localeCompare(String(a.data.date)));
  render();
  msg(`Loaded ${posts.length} posts, ${photos.length} photos.`);
}
function render() {
  const pub = posts.filter((p) => !p.data.draft);
  const topics = new Set(pub.flatMap((p) => p.data.tags || []));
  const stats = [
    [pub.length, "published posts"], [posts.length - pub.length, "drafts"],
    [pub.filter((p) => p.data.section === "poetry").length, "poems published"],
    [photos.length, "photos"], [topics.size, "topics"],
  ];
  $("stats").innerHTML = stats.map(([n, l]) => `<div class="stat"><b>${n}</b><span>${l}</span></div>`).join("");
  // Suggestions only from topics already used on published posts — no preset list.
  const allTags = [...new Set(pub.flatMap((p) => p.data.tags || []))].sort();
  $("tagList").innerHTML = allTags.map((t) => `<option value="${t.replace(/"/g, "&quot;")}">`).join("");
  renderSelectedTags();
  renderList(); renderPhotos();
}
function renderList() {
  const q = $("search").value.toLowerCase(), sec = $("filterSection").value, st = $("filterState").value;
  const rows = posts.filter((p) =>
    (!sec || (p.data.section || "blog") === sec) &&
    (!st || (st === "draft") === !!p.data.draft) &&
    (!q || (p.data.title || "").toLowerCase().includes(q) || (p.data.tags || []).join(" ").toLowerCase().includes(q)));
  $("postList").innerHTML = rows.map((p, i) => `<li>
    <div><strong>${p.data.title || p.path}</strong>
    <small>${p.data.date || ""} · ${p.data.section || "blog"} · ${(p.data.tags || []).map((t) => "#" + t).join(" ")}</small></div>
    <span class="badge ${p.data.draft ? "draft" : ""}">${p.data.draft ? "draft" : "published"}</span>
    <button data-edit="${posts.indexOf(p)}">Edit</button>
    <button data-del="${posts.indexOf(p)}" class="ghost">Delete</button></li>`).join("") || "<li>No posts match.</li>";
  document.querySelectorAll("[data-edit]").forEach((b) => b.onclick = () => editPost(posts[+b.dataset.edit]));
  document.querySelectorAll("[data-del]").forEach((b) => b.onclick = () => deletePost(posts[+b.dataset.del]));
}
function renderPhotos() {
  $("photoList").innerHTML = photos.map((p) => `<li><div><strong>${p.data.title || p.path}</strong><small>${p.data.location || ""} · ${p.data.date || ""}</small></div></li>`).join("");
}

// ---- editor ----
function showTab(name) {
  document.querySelectorAll(".tab").forEach((t) => t.classList.toggle("active", t.dataset.tab === name));
  document.querySelectorAll(".tabpane").forEach((p) => p.hidden = p.id !== "tab-" + name);
}
document.querySelectorAll(".tab").forEach((t) => t.onclick = () => showTab(t.dataset.tab));
$("search").oninput = renderList; $("filterSection").onchange = renderList; $("filterState").onchange = renderList;
$("refresh").onclick = () => loadAll().catch((e) => msg(e.message, true));
$("fSection").onchange = () => { if ($("fSection").value === "poetry" && !editing) $("fDraft").checked = true; };
$("fTitle").oninput = () => { if (!editing) $("fSlug").value = slugify($("fTitle").value); };
$("fCover").oninput = () => { const v = $("fCover").value; $("coverPreview").hidden = !v; $("coverPreview").src = v; };

document.querySelectorAll("[data-cmd]").forEach((b) => b.onclick = () => { document.execCommand(b.dataset.cmd); $("editor").focus(); });
document.querySelectorAll("[data-block]").forEach((b) => b.onclick = () => { document.execCommand("formatBlock", false, b.dataset.block); $("editor").focus(); });
$("codeBtn").onclick = () => { const s = getSelection().toString(); if (s) document.execCommand("insertHTML", false, `<code>${s.replace(/</g, "&lt;")}</code>`); };
$("linkBtn").onclick = () => { const u = prompt("Link URL:"); if (u) document.execCommand("createLink", false, u); };
$("imgBtn").onclick = () => $("inlineImg").click();
$("inlineImg").onchange = async () => {
  const f = $("inlineImg").files[0]; if (!f) return;
  try { msg("Uploading image…"); const url = await uploadImage(f); const alt = prompt("Image alt text (describe the image):", "") || ""; document.execCommand("insertHTML", false, `<img src="${url}" alt="${alt.replace(/"/g, "&quot;")}">`); msg("Image uploaded and inserted."); }
  catch (e) { msg(e.message, true); }
};

function editPost(p) {
  editing = { path: p.path, sha: p.sha };
  $("editorTitle").textContent = "Edit post";
  $("fTitle").value = p.data.title || "";
  $("fSlug").value = p.path.split("/").pop().replace(/\.md$/, "");
  $("fSlug").disabled = true;
  $("fSection").value = p.data.section || "blog";
  $("fLang").value = p.data.lang || "en";
  $("fDate").value = String(p.data.date || "").slice(0, 10);
  $("fDesc").value = p.data.description || "";
  selectedTags = [...(p.data.tags || [])]; $("fTags").value = ""; renderSelectedTags();
  $("fCover").value = p.data.cover || ""; $("fCoverAlt").value = p.data.coverAlt || ""; $("fCover").dispatchEvent(new Event("input"));
  $("fDraft").checked = !!p.data.draft;
  $("fFeatured").checked = !!p.data.featured;
  $("fSeoTitle").value = p.data.seoTitle || "";
  $("fSeoDesc").value = p.data.seoDescription || "";
  $("editor").innerHTML = mdToHtml(p.body || "");
  $("saveBtn").textContent = $("fDraft").checked ? "Save draft" : "Publish update";
  showTab("editor"); window.scrollTo(0, 0);
}
function clearEditor() {
  editing = null; $("tab-editor").reset(); $("editor").innerHTML = "";
  selectedTags = []; renderSelectedTags();
  $("fSlug").disabled = false; $("editorTitle").textContent = "New post";
  $("fDate").value = new Date().toISOString().slice(0, 10);
  $("coverPreview").hidden = true; $("saveBtn").textContent = "Publish";
}
$("newBtn").onclick = clearEditor;
$("fTags").addEventListener("keydown", (e) => {
  if (e.key === "Enter" || e.key === ",") { e.preventDefault(); addTagsFromInput(); }
});
$("fTags").addEventListener("blur", addTagsFromInput);
$("previewBtn").onclick = () => {
  $("previewBody").innerHTML = `<h1>${$("fTitle").value.replace(/</g, "&lt;")}</h1>` + $("editor").innerHTML;
  $("previewDlg").showModal();
};
$("previewClose").onclick = () => $("previewDlg").close();

async function uploadImage(file) {
  const name = Date.now() + "-" + slugify(file.name.replace(/\.[^.]+$/, "")) + "." + (file.name.split(".").pop() || "jpg").toLowerCase();
  const path = "public/images/uploads/" + name;
  const buf = new Uint8Array(await file.arrayBuffer());
  let bin = ""; buf.forEach((b) => bin += String.fromCharCode(b));
  await api(`/repos/${REPO}/contents/${path}`, {
    method: "PUT",
    body: JSON.stringify({ message: `Upload image ${name} via blog admin`, content: btoa(bin), branch: BRANCH }),
  });
  return "https://wkazisan.ami.bd/images/uploads/" + name;
}

$("tab-editor").onsubmit = async (e) => {
  e.preventDefault();
  const btn = $("saveBtn"); btn.disabled = true;
  try {
    let cover = $("fCover").value.trim();
    if ($("fCoverFile").files[0]) { msg("Uploading cover…"); cover = await uploadImage($("fCoverFile").files[0]); }
    const q = (s) => JSON.stringify(String(s ?? ""));
    addTagsFromInput();
    const tags = [...selectedTags];
    const fm = [
      "---",
      `title: ${q($("fTitle").value.trim())}`,
      `description: ${q($("fDesc").value.trim())}`,
      `date: ${$("fDate").value || new Date().toISOString().slice(0, 10)}`,
      `tags: [${tags.map(q).join(", ")}]`,
      `section: ${$("fSection").value}`,
      `lang: ${$("fLang").value}`,
      `featured: ${$("fFeatured").checked}`,
      `draft: ${$("fDraft").checked}`,
    ];
    if (cover) fm.push(`cover: ${q(cover)}`);
    if ($("fCoverAlt").value.trim()) fm.push(`coverAlt: ${q($("fCoverAlt").value.trim())}`);
    if ($("fSeoTitle").value.trim()) fm.push(`seoTitle: ${q($("fSeoTitle").value.trim())}`);
    if ($("fSeoDesc").value.trim()) fm.push(`seoDescription: ${q($("fSeoDesc").value.trim())}`);
    fm.push("---", "");
    const content = fm.join("\n") + htmlToMd($("editor"));
    const slug = editing ? editing.path.split("/").pop().replace(/\.md$/, "") : slugify($("fSlug").value || $("fTitle").value);
    const path = editing ? editing.path : `src/content/blog/${slug}.md`;
    const body = { message: `${editing ? "Update" : "Add"} post ${slug} via blog admin`, content: b64encode(content), branch: BRANCH };
    if (editing) body.sha = editing.sha;
    else if (posts.some((p) => p.path === path)) throw new Error("A post with this slug already exists — change the slug.");
    msg("Committing to GitHub…");
    await api(`/repos/${REPO}/contents/${path}`, { method: "PUT", body: JSON.stringify(body) });
    const sched = $("fDate").value > new Date().toISOString().slice(0, 10);
    msg($("fDraft").checked ? "Draft saved in GitHub. It is hidden from the site." : sched ? `Scheduled for ${$("fDate").value}. Hidden until that date, then it goes live automatically.` : "Published! Committed to GitHub — site rebuilds in about a minute.");
    localStorage.removeItem(AUTOSAVE_KEY);
    clearEditor(); await loadAll(); showTab("posts");
  } catch (err) { msg(err.message, true); }
  btn.disabled = false;
};

async function deletePost(p) {
  if (!confirm(`Delete "${p.data.title}" permanently from GitHub?`)) return;
  try {
    await api(`/repos/${REPO}/contents/${p.path}`, {
      method: "DELETE",
      body: JSON.stringify({ message: `Delete post via blog admin`, sha: p.sha, branch: BRANCH }),
    });
    msg("Deleted."); await loadAll();
  } catch (e) { msg(e.message, true); }
}

$("photoBtn").onclick = async () => {
  const f = $("pFile").files[0], title = $("pTitle").value.trim();
  if (!f || !title) return msg("Photo title and file both needed.", true);
  try {
    msg("Uploading photo…");
    const url = await uploadImage(f);
    const slug = slugify(title);
    const md = `---\ntitle: ${JSON.stringify(title)}\nlocation: ${JSON.stringify($("pLocation").value.trim())}\ndate: ${new Date().toISOString().slice(0, 10)}\ncover: ${JSON.stringify(url)}\ndescription: ${JSON.stringify($("pAlt").value.trim() || title)}\n---\n`;
    await api(`/repos/${REPO}/contents/src/content/gallery/${slug}.md`, {
      method: "PUT",
      body: JSON.stringify({ message: `Add photo ${slug} via blog admin`, content: b64encode(md), branch: BRANCH }),
    });
    msg("Photo uploaded to gallery. Site rebuilds in about a minute.");
    await loadAll();
  } catch (e) { msg(e.message, true); }
};

$("themeToggle").onclick = () => {
  const t = document.documentElement.dataset.theme === "light" ? "dark" : "light";
  document.documentElement.dataset.theme = t;
  try { localStorage.setItem("wkazisan-theme", t); } catch {}
};
$("codeBlockBtn").onclick = () => {
  const lang = $("codeLang").value;
  const sel = getSelection().toString() || "// your code here";
  document.execCommand("insertHTML", false,
    `<pre data-lang="${lang}"><code>${sel.replace(/&/g,"&amp;").replace(/</g,"&lt;")}</code></pre><p><br></p>`);
  $("editor").focus();
};

// ---- auth ----
async function login(t) {
  token = t.trim();
  const me = await api("/user");
  const remember = document.getElementById("remember")?.value || "tab";
  localStorage.setItem("wkazisan-cms-idle", document.getElementById("idleLogout")?.checked === false ? "off" : "on");
  if (remember === "tab") { sessionStorage.setItem("wkazisan-cms-token", token); localStorage.removeItem("wkazisan-cms-auth"); }
  else localStorage.setItem("wkazisan-cms-auth", JSON.stringify({ token, exp: Date.now() + (remember === "day" ? 864e5 : 2592e6) }));
  armIdle();
  $("login").hidden = true; $("app").hidden = false; $("logout").hidden = false;
  clearEditor();
  await loadAll();
  msg(`Logged in as ${me.login}. ` + $("msg").textContent);
}
$("loginBtn").onclick = async () => {
  try { await login($("token").value); }
  catch (e) { $("loginMsg").textContent = e.message; $("loginMsg").classList.add("err"); }
};
$("logout").onclick = logoutNow;
if (token) login(token).catch((e) => { $("loginMsg").textContent = e.message; $("loginMsg").classList.add("err"); });

// ---- Site Settings (src/data/settings.json) ----
let settingsObj = null, settingsSha = null;
const SETTINGS_FIELDS = [
  ["siteTitle","Site title"],["siteName","Site name"],["handle","Handle"],["role","Role"],
  ["description","Site description","area"],["email","Email"],["location","Location"],
  ["hero.name","Hero name"],["hero.headline","Hero headline"],["hero.photoUrl","Hero photo URL"],
  ["hero.paragraph","Hero paragraph","area"],["hero.seeWorkLabel","See the work button label"],
  ["hero.seeWorkUrl","See the work link"],["hero.spec","Hero spec rows (one per line: key = value)","spec"],
  ["nav","Header menu (one per line: label | href | visible/hidden)","nav"],
  ["footer.creditText","Footer credit text"],["footer.creditUrl","Footer credit link"],
  ["footer.socials","Social links (one per line: Label | URL | icon)","socials"],
  ["contact.heading","Contact heading"],["contact.paragraph","Contact paragraph","area"],
  ["contact.location","Contact location"],["contact.buttonLabel","Contact button label"],
  ["featured.slugs","Featured articles (post slugs, comma separated; empty = use Featured tick on posts)","slugs"],
  ["pages.portfolio.title","Portfolio page title"],["pages.portfolio.description","Portfolio page description","area"],
  ["pages.portfolio.body","Portfolio page content (blank line = new paragraph)","area"],
  ["pages.portfolio.linkLabel","Portfolio link label"],["pages.portfolio.linkUrl","Portfolio link URL"],
  ["pages.wattwise.title","WattWise page title"],["pages.wattwise.description","WattWise page description","area"],
  ["pages.wattwise.body","WattWise page content (blank line = new paragraph)","area"],
  ["pages.wattwise.linkLabel","WattWise link label"],["pages.wattwise.linkUrl","WattWise link URL"],
  ["defaultTheme","Default theme (auto / light / dark)"],
  ["seo.titleTemplate","SEO title template ({title} and {site})"],
  ["seo.defaultDescription","SEO default description","area"],["seo.ogImage","SEO OG image URL"],
  ["numbersVisible","Numbers page visible (true / false)"],
];
const getPath = (o, p) => p.split(".").reduce((a, k) => a?.[k], o);
const setPath = (o, p, v) => { const ks = p.split("."); let a = o; ks.slice(0, -1).forEach((k) => a = a[k] ??= {}); a[ks.at(-1)] = v; };
function fieldText(path, type) {
  const v = getPath(settingsObj, path);
  if (type === "spec") return (v || []).map((r) => `${r.key} = ${r.value}`).join("\n");
  if (type === "nav") return (v || []).map((r) => `${r.label} | ${r.href} | ${r.visible === false ? "hidden" : "visible"}`).join("\n");
  if (type === "socials") return (v || []).map((r) => `${r.label} | ${r.url} | ${r.icon}`).join("\n");
  if (type === "slugs") return (v || []).join(", ");
  return v ?? "";
}
function parseField(path, type, text) {
  const lines = text.split("\n").map((s) => s.trim()).filter(Boolean);
  if (type === "spec") return lines.map((l) => { const i = l.indexOf("="); return { key: l.slice(0, i).trim(), value: l.slice(i + 1).trim() }; });
  if (type === "nav") return lines.map((l) => { const [label, href, vis] = l.split("|").map((s) => s.trim()); return { label, href, visible: vis !== "hidden" }; });
  if (type === "socials") return lines.map((l) => { const [label, url, icon] = l.split("|").map((s) => s.trim()); return { label, url, icon: icon || "link" }; });
  if (type === "slugs") return text.split(",").map((s) => s.trim()).filter(Boolean);
  if (path === "numbersVisible") return text.trim().toLowerCase() !== "false";
  return text.trim();
}
async function loadSettings() {
  const c = await api(`/repos/${REPO}/contents/src/data/settings.json?ref=${BRANCH}`);
  settingsSha = c.sha;
  settingsObj = JSON.parse(b64decode(c.content));
  $("settingsFields").innerHTML = SETTINGS_FIELDS.map(([path, label, type], i) =>
    `<label>${label}${type ? ` <textarea id="set-${i}" rows="${type === "area" || type === "spec" || type === "nav" || type === "socials" ? 4 : 2}"></textarea>` : ` <input id="set-${i}" />`}</label>`).join("");
  SETTINGS_FIELDS.forEach(([path, , type], i) => { $("set-" + i).value = fieldText(path, type); });
}
$("tab-settings").onsubmit = async (e) => {
  e.preventDefault();
  const btn = $("settingsSave"); btn.disabled = true;
  try {
    if (!settingsObj) await loadSettings();
    SETTINGS_FIELDS.forEach(([path, , type], i) => setPath(settingsObj, path, parseField(path, type, $("set-" + i).value)));
    const body = { message: "Update site settings via blog admin", content: b64encode(JSON.stringify(settingsObj, null, 2) + "\n"), branch: BRANCH, sha: settingsSha };
    const r = await api(`/repos/${REPO}/contents/src/data/settings.json`, { method: "PUT", body: JSON.stringify(body) });
    settingsSha = r.content.sha;
    msg("Settings saved to GitHub — site rebuilds in about a minute.");
  } catch (err) { msg(err.message, true); }
  btn.disabled = false;
};
document.querySelector('[data-tab="settings"]').addEventListener("click", () => {
  if (!settingsObj) loadSettings().catch((e) => msg(e.message, true));
});

// ---- advanced editor: word count, live preview, autosave, shortcuts ----
const AUTOSAVE_KEY = "wkazisan-cms-autosave";
function editorStats() {
  const text = $("editor").innerText.trim();
  const words = text ? text.split(/\s+/).length : 0;
  $("wordCount").textContent = `${words} words · ${Math.max(1, Math.round(words / 200))} min read`;
  if ($("livePreview").checked) {
    $("livePreviewBody").hidden = false;
    $("livePreviewBody").innerHTML = `<h1>${$("fTitle").value.replace(/</g, "&lt;")}</h1>` + $("editor").innerHTML;
  } else $("livePreviewBody").hidden = true;
}
let autosaveTimer = null;
function scheduleAutosave() {
  clearTimeout(autosaveTimer);
  autosaveTimer = setTimeout(() => {
    if (editing) { $("autosaveState").textContent = "Editing saved post (autosave off)"; return; }
    const data = {
      title: $("fTitle").value, slug: $("fSlug").value, section: $("fSection").value,
      date: $("fDate").value, lang: $("fLang").value, desc: $("fDesc").value,
      tags: selectedTags, cover: $("fCover").value, coverAlt: $("fCoverAlt").value,
      draft: $("fDraft").checked, featured: $("fFeatured").checked,
      seoTitle: $("fSeoTitle").value, seoDesc: $("fSeoDesc").value,
      html: $("editor").innerHTML, at: Date.now(),
    };
    if (!data.title && !data.html.trim()) return;
    try {
      localStorage.setItem(AUTOSAVE_KEY, JSON.stringify(data));
      $("autosaveState").textContent = "Autosaved " + new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) + " (this browser)";
    } catch {}
  }, 800);
}
function restoreAutosave() {
  try {
    const d = JSON.parse(localStorage.getItem(AUTOSAVE_KEY) || "null");
    if (!d || (!d.title && !d.html)) return;
    if (!confirm(`Restore autosaved draft "${d.title || "untitled"}" from ${new Date(d.at).toLocaleString()}? Cancel discards it.`)) {
      localStorage.removeItem(AUTOSAVE_KEY); return;
    }
    $("fTitle").value = d.title || ""; $("fSlug").value = d.slug || "";
    $("fSection").value = d.section || "blog"; $("fDate").value = d.date || "";
    $("fLang").value = d.lang || "en"; $("fDesc").value = d.desc || "";
    selectedTags = d.tags || []; renderSelectedTags();
    $("fCover").value = d.cover || ""; $("fCoverAlt").value = d.coverAlt || "";
    $("fCover").dispatchEvent(new Event("input"));
    $("fDraft").checked = !!d.draft; $("fFeatured").checked = !!d.featured;
    $("fSeoTitle").value = d.seoTitle || ""; $("fSeoDesc").value = d.seoDesc || "";
    $("editor").innerHTML = d.html || "";
    editorStats(); counters();
  } catch {}
}
function counters() {
  $("descCount").textContent = `(${$("fDesc").value.length}/160 ideal)`;
  $("seoTitleCount").textContent = `(${$("fSeoTitle").value.length}/60 ideal)`;
  $("seoDescCount").textContent = `(${$("fSeoDesc").value.length}/160 ideal)`;
}
["fDesc", "fSeoTitle", "fSeoDesc"].forEach((id) => $(id).addEventListener("input", counters));
$("editor").addEventListener("input", () => { editorStats(); scheduleAutosave(); });
$("tab-editor").addEventListener("input", scheduleAutosave);
$("livePreview").onchange = editorStats;
$("fTitle").addEventListener("input", editorStats);
$("hrBtn").onclick = () => { document.execCommand("insertHTML", false, "<hr><p><br></p>"); $("editor").focus(); editorStats(); };
$("tableBtn").onclick = () => {
  const rows = Math.min(20, Math.max(1, parseInt(prompt("Table rows (including header):", "3") || "0", 10)));
  const cols = Math.min(8, Math.max(1, parseInt(prompt("Table columns:", "3") || "0", 10)));
  if (!rows || !cols) return;
  let html = "<table><tr>" + "<th>Header</th>".repeat(cols) + "</tr>";
  for (let r = 1; r < rows; r++) html += "<tr>" + "<td>Cell</td>".repeat(cols) + "</tr>";
  document.execCommand("insertHTML", false, html + "</table><p><br></p>");
  $("editor").focus(); editorStats();
};
$("editor").addEventListener("keydown", (e) => {
  const inPre = getSelection().anchorNode?.parentElement?.closest?.("pre");
  if (e.key === "Tab" && inPre) { e.preventDefault(); document.execCommand("insertText", false, "  "); }
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") { e.preventDefault(); $("linkBtn").click(); }
  if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key.toLowerCase() === "c") { e.preventDefault(); $("codeBlockBtn").click(); }
});
const _clearEditor = clearEditor;
clearEditor = function () { _clearEditor(); editorStats(); counters(); };
const _editPost = editPost;
editPost = function (p) { _editPost(p); editorStats(); counters(); };
counters(); editorStats();
if (token) setTimeout(restoreAutosave, 1500);
