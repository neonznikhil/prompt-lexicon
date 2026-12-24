#!/usr/bin/env node
/**
 * Prompt Lexicon static builder.
 *
 *   node scripts/build.mjs   -> writes dist/
 *
 * Reads data/, validates it, renders every page, API JSON, llms.txt, sitemap.
 */
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync, copyFileSync, cpSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

import { validateDataset, validateDomains, validateEntriesFile, validateRecipesFile, collectWarnings } from "./validate-data.mjs";
import { buildSearchIndex, escapeHtml, groupByLetter, highlightTerm, wordOfDay } from "../src/lib/query.mjs";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const DATA = join(ROOT, "data");
const DIST = join(ROOT, "dist");
const SRC_ASSETS = join(ROOT, "src", "assets");
const PUBLIC = join(ROOT, "public");

const DOMAINS = JSON.parse(readFileSync(join(DATA, "domains.json"), "utf8"));
const META = JSON.parse(readFileSync(join(DATA, "meta.json"), "utf8"));
const RECIPES = JSON.parse(readFileSync(join(DATA, "recipes.json"), "utf8"));
const ENTRIES = [];
for (const f of readdirSync(join(DATA, "entries")).filter((x) => x.endsWith(".json")).sort()) {
  const arr = JSON.parse(readFileSync(join(DATA, "entries", f), "utf8"));
  if (!Array.isArray(arr)) throw new Error(`${f}: top-level must be an array`);
  ENTRIES.push(...arr);
}

// ---- validate ----
const dErrs = validateDomains(DOMAINS);
if (dErrs.length) { console.error("domains.json invalid:"); dErrs.forEach((e) => console.error("  " + e)); process.exit(1); }
const errors = validateDataset({ entries: ENTRIES, recipes: RECIPES, domains: DOMAINS });
if (errors.length) { console.error("Data invalid:"); errors.slice(0, 60).forEach((e) => console.error("  " + e)); process.exit(1); }
const warnings = collectWarnings(ENTRIES);
if (warnings.length) { console.warn(`Data warnings: ${warnings.length}`); warnings.slice(0, 20).forEach((w) => console.warn("  ! " + w)); }

const domainById = Object.fromEntries(DOMAINS.map((d) => [d.id, d]));
const entriesBySlug = new Map(ENTRIES.map((e) => [e.slug, e]));
const entriesByDomain = Object.fromEntries(DOMAINS.map((d) => [d.id, ENTRIES.filter((e) => e.domain === d.id).sort((a, b) => a.term.localeCompare(b.term))]));
const slugToDomain = (slug) => entriesBySlug.get(slug)?.domain;

// ---- prepare dist ----
rmSync(DIST, { recursive: true, force: true });
mkdirSync(DIST, { recursive: true });
mkdirSync(join(DIST, "assets"), { recursive: true });
mkdirSync(join(DIST, "api"), { recursive: true });

// copy assets + public
cpSync(SRC_ASSETS, join(DIST, "assets"), { recursive: true });
if (existsSync(PUBLIC)) cpSync(PUBLIC, DIST, { recursive: true });

// font CSS: use fontsource's own CSS (with unicode-range) and copy all font files
const fontCss = buildFontCss();
const globalCssRaw = readFileSync(join(SRC_ASSETS, "global.css"), "utf8");
const globalCss = globalCssRaw
  .split("\n")
  .filter((line) => !line.trim().startsWith('@import "@fontsource-variable'))
  .join("\n");
writeFileSync(join(DIST, "assets", "global.css"), fontCss + "\n" + globalCss);

// ---- helpers ----
function esc(s) { return escapeHtml(s); }
function layout({ title, description, canonical, body, jsonLd = null, ogType = "website" }) {
  const site = "https://neonznikhil.github.io";
  const url = site + canonical;
  const desc = (description || META.description).slice(0, 160);
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)} — Prompt Lexicon</title>
<meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${url}">
<meta property="og:type" content="${ogType}">
<meta property="og:title" content="${esc(title)} — Prompt Lexicon">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:url" content="${url}">
<meta property="og:site_name" content="Prompt Lexicon">
<meta name="twitter:card" content="summary">
<meta name="twitter:title" content="${esc(title)} — Prompt Lexicon">
<meta name="twitter:description" content="${esc(desc)}">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="stylesheet" href="/assets/global.css">
${jsonLd ? `<script type="application/ld+json">${JSON.stringify(jsonLd)}</script>` : ""}
<script>
  (function(){try{var t=localStorage.getItem('pl-theme');if(!t){t=window.matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light';}document.documentElement.setAttribute('data-theme',t);}catch(e){document.documentElement.setAttribute('data-theme','light');}})();
</script>
</head>
<body>
<a class="skip-link" href="#main">Skip to content</a>
${header()}
<main id="main">
${body}
</main>
${footer()}
<script src="/assets/app.js" defer></script>
</body>
</html>`;
}

function header(active = "") {
  const nav = [
    ["Explore", "/explore/"],
    ["Domains", "/#domains"],
    ["Recipes", "/recipes/"],
    ["For agents", "/agents/"],
    ["Contribute", "/contribute/"],
  ];
  return `<header class="site-header"><div class="container bar">
    <a class="brand" href="/"><span class="brand-mark">PL</span><span>Prompt Lexicon</span></a>
    <nav class="nav" aria-label="Primary">
      ${nav.map(([label, href]) => `<a href="${href}" class="${active === label ? "active" : ""}">${esc(label)}</a>`).join("")}
    </nav>
    <div class="header-actions">
      <button class="icon-btn" data-theme-toggle aria-label="Toggle theme">☾</button>
      <a class="icon-btn" href="https://github.com/neonznikhil/prompt-lexicon" aria-label="GitHub" target="_blank" rel="noopener">GH</a>
      <button class="icon-btn menu-btn" data-menu-toggle aria-label="Menu">☰</button>
    </div>
  </div></header>`;
}

function footer() {
  return `<footer class="site-footer"><div class="container">
    <div class="footer-grid">
      <div>
        <div class="brand" style="margin-bottom:10px"><span class="brand-mark">PL</span><span>Prompt Lexicon</span></div>
        <p class="muted" style="font-size:.9rem;max-width:40ch">The right word changes the answer. An open-source, sourced dictionary of precision words for humans and AI agents.</p>
      </div>
      <div><h4>Browse</h4><a href="/explore/">All words</a><a href="/recipes/">Recipes</a><a href="/agents/">For agents</a><a href="/contribute/">Contribute</a></div>
      <div><h4>Domains</h4>${DOMAINS.map((d) => `<a href="/${d.id === "3d" ? "3d" : d.id}/">${esc(d.name)}</a>`).join("")}</div>
      <div><h4>Project</h4><a href="https://github.com/neonznikhil/prompt-lexicon">GitHub</a><a href="/llms.txt">llms.txt</a><a href="/api/lexicon.json">API</a><a href="/sitemap.xml">Sitemap</a></div>
    </div>
    <div class="footer-bottom">
      <span>© Prompt Lexicon contributors · ${esc(META.license)}</span>
      <span>${ENTRIES.length} words · ${DOMAINS.length} domains · ${RECIPES.length} recipes</span>
    </div>
  </div></footer>`;
}

function domainDot(id) { return `var(--d-${id})`; }
function domainChip(d) { return `<a class="domain-card" href="/${d.id === "3d" ? "3d" : d.id}/" style="--ink-domain:${d.color}">
    <div class="top"><span class="dot" style="background:${d.color}"></span><span class="count">${entriesByDomain[d.id].length} words</span></div>
    <div class="name">${esc(d.name)}</div>
    <div class="tagline">${esc(d.tagline)}</div>
    <div class="desc">${esc(d.description)}</div>
  </a>`; }

function entryCard(e) {
  const color = domainById[e.domain]?.color ?? "#888";
  return `<a class="entry-card" href="/word/${e.slug}/">
    <div class="term">${esc(e.term)}</div>
    <div class="meta">
      <span class="badge" style="border-color:${color};color:${color}">${esc(domainById[e.domain]?.short ?? e.domain)}</span>
      <span class="badge">${esc(e.type)}</span>
    </div>
    <div class="summary">${esc(e.summary)}</div>
    <div class="tags">${(e.tags ?? []).map((t) => `<span class="tag">${esc(t)}</span>`).join("")}</div>
  </a>`;
}

function writePage(relPath, html) {
  const full = join(DIST, relPath);
  mkdirSync(dirname(full), { recursive: true });
  writeFileSync(full, html);
}

// ---- home ----
const wod = wordOfDay(ENTRIES);
const wodHtml = wod ? `
  <div class="specimen">
    <div class="top" style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px">
      <span class="eyebrow">Word of the day</span>
      <span class="badge" style="border-color:${domainById[wod.domain]?.color};color:${domainById[wod.domain]?.color}">${esc(domainById[wod.domain]?.short)}</span>
    </div>
    <div class="word">${esc(wod.term)}</div>
    <p style="margin-top:10px;color:var(--ink-2)">${esc(wod.summary)}</p>
    <div class="example">
      <div class="label">Weak</div>
      <div class="weak">${esc(wod.example.weak)}</div>
      <div class="label" style="margin-top:10px">Strong</div>
      <div class="strong">${highlightTerm(wod.example.strong, wod)}</div>
    </div>
    <div style="margin-top:16px"><a class="copy-btn" data-copy="${esc(wod.example.strong)}">Copy strong prompt</a> <a href="/word/${wod.slug}/" style="margin-left:8px;font-size:.85rem;color:var(--accent)">Read entry →</a></div>
  </div>` : "";

const homeBody = `
<section class="hero">
  <div class="container hero-grid">
    <div>
      <p class="eyebrow">Open source · Sourced · For humans and agents</p>
      <h1 class="hero-title">The right word <em>changes</em> the answer.</h1>
      <p class="hero-sub">A free, sourced dictionary of the words, constraints, roles and techniques that make AI prompts work — for software, websites, games, 3D, motion and images. Find the exact word, see it in a prompt, copy.</p>
      <div data-home-search-wrap>
        <div class="hero-search">
          <span style="color:var(--muted)">⌕</span>
          <input data-home-search type="search" placeholder="Search ${ENTRIES.length} words — try “idempotent”, “rim light”, “ease-out”…" aria-label="Search the lexicon">
          <span class="kbd">/</span>
        </div>
        <div class="search-results" data-home-results></div>
      </div>
      <div style="margin-top:18px;display:flex;gap:8px;flex-wrap:wrap">
        ${DOMAINS.slice(0, 4).map((d) => `<a class="chip" href="/${d.id === "3d" ? "3d" : d.id}/">${esc(d.short)}</a>`).join("")}
        <a class="chip" href="/explore/">All words →</a>
      </div>
    </div>
    ${wodHtml}
  </div>
</section>

<section class="section" id="domains">
  <div class="container">
    <div class="section-head">
      <div><p class="eyebrow">Domains</p><h2 class="title">Seven shelves, software deepest.</h2></div>
      <p class="desc">Each domain is its own vocabulary. Software is the largest — planning, debugging, testing, architecture, security, performance. The other six cover the words that steer websites, games, 3D, motion and images.</p>
    </div>
    <div class="domain-grid">
      ${DOMAINS.map(domainChip).join("")}
    </div>
  </div>
</section>

<section class="section-tight">
  <div class="container stats">
    <div class="stat"><div class="num">${ENTRIES.length}</div><div class="label">Sourced words</div></div>
    <div class="stat"><div class="num">${DOMAINS.length}</div><div class="label">Domains</div></div>
    <div class="stat"><div class="num">${new Set(ENTRIES.flatMap((e) => e.sources.map((s) => s.url))).size}</div><div class="label">Distinct sources</div></div>
    <div class="stat"><div class="num">${RECIPES.length}</div><div class="label">Prompt recipes</div></div>
  </div>
</section>

<section class="section">
  <div class="container">
    <div class="section-head">
      <div><p class="eyebrow">How it works</p><h2 class="title">Find the word. See it in a prompt. Copy.</h2></div>
      <p class="desc">Every entry shows the word, why it works, when to reach for it, and a weak prompt rewritten to be strong — with the word highlighted so you can see exactly what changed.</p>
    </div>
    <div class="entry-grid">
      ${ENTRIES.filter((e) => (e.tags || []).includes("debug") || (e.tags || []).includes("design")).slice(0, 6).map(entryCard).join("")}
    </div>
    <div style="margin-top:24px"><a class="chip" href="/explore/">Browse all words →</a></div>
  </div>
</section>

<section class="section">
  <div class="container">
    <div class="section-head">
      <div><p class="eyebrow">Recipes</p><h2 class="title">Whole prompts, built from the words.</h2></div>
      <p class="desc">Task-shaped prompt templates — debug a stack trace, review a diff, plan an architecture, shoot a portrait — each assembled from the lexicon and ready to copy.</p>
    </div>
    <div class="recipe-grid">
      ${RECIPES.slice(0, 4).map((r) => `<a class="recipe-card" href="/recipes/${r.slug}/">
        <div class="title">${esc(r.title)}</div>
        <div class="desc">${esc(r.description)}</div>
        <div style="margin-top:10px;font-size:.8rem;color:var(--muted)">${esc(domainById[r.domain]?.name ?? r.domain)} · ${r.words.length} words</div>
      </a>`).join("")}
    </div>
    <div style="margin-top:24px"><a class="chip" href="/recipes/">All recipes →</a></div>
  </div>
</section>

<section class="section">
  <div class="container">
    <div class="section-head">
      <div><p class="eyebrow">For agents</p><h2 class="title">Built for humans. Readable by agents.</h2></div>
      <p class="desc">The whole lexicon ships as JSON, a search index, and an llms.txt. Fetch it from any agent, or install the skill.</p>
    </div>
    <div class="endpoint"><div class="path">GET /api/lexicon.json</div><div class="desc">Every entry, full detail.</div></div>
    <div class="endpoint"><div class="path">GET /api/search-index.json</div><div class="desc">Lean index for instant client-side search.</div></div>
    <div class="endpoint"><div class="path">GET /llms.txt</div><div class="desc">LLM-friendly index with links to every domain and recipe.</div></div>
    <div style="margin-top:12px"><a class="chip" href="/agents/">How to use from an agent →</a></div>
  </div>
</section>

<section class="section" style="padding-top:0">
  <div class="container">
    <div class="section-head">
      <div><p class="eyebrow">Contribute</p><h2 class="title">One word is enough.</h2></div>
      <p class="desc">The lexicon grows by pull request. Add a word with a source, or fix a weak example. Every entry is plain JSON.</p>
    </div>
    <a class="chip" href="/contribute/">Read the contribution guide →</a>
    <a class="chip" href="https://github.com/neonznikhil/prompt-lexicon" target="_blank" rel="noopener">Open on GitHub →</a>
  </div>
</section>`;
writePage("index.html", layout({ title: "Home", description: META.description, canonical: "/", body: homeBody, jsonLd: { "@context": "https://schema.org", "@type": "WebSite", name: "Prompt Lexicon", url: "https://neonznikhil.github.io", description: META.description } }));

// ---- explore ----
const exploreBody = `
<section class="section" style="padding-top:48px">
  <div class="container">
    <p class="eyebrow">Library</p>
    <h1 class="display h1" style="margin:8px 0 6px">Search ${ENTRIES.length} words.</h1>
    <p class="lede">Filter by domain and intent, or just type. Results update as you type.</p>
    <div class="search-bar" style="margin-top:20px">
      <span style="color:var(--muted)">⌕</span>
      <input data-explore-search type="search" placeholder="Try “idempotent”, “rim light”, “ease-out”, “edge cases”…" aria-label="Search the lexicon">
      <span class="kbd">/</span>
    </div>
    <div class="filter-row" style="margin-top:16px">
      <span class="filter-label">Domain</span>
      <button class="chip active" data-domain-chip="all">All</button>
      ${DOMAINS.map((d) => `<button class="chip" data-domain-chip="${d.id}">${esc(d.short)}</button>`).join("")}
    </div>
    <div class="filter-row">
      <span class="filter-label">Intent</span>
      <button class="chip active" data-intent-chip="all">All</button>
      ${META_INTENTS().map((i) => `<button class="chip" data-intent-chip="${i}">${esc(i)}</button>`).join("")}
    </div>
    <div class="result-count" data-result-count></div>
    <div class="entry-grid" data-explore-grid></div>
  </div>
</section>`;
writePage("explore/index.html", layout({ title: "Explore", description: "Search and filter every word in the Prompt Lexicon.", canonical: "/explore/", body: exploreBody }));

// ---- domain pages ----
for (const d of DOMAINS) {
  const slug = d.id === "3d" ? "3d" : d.id;
  const list = entriesByDomain[d.id];
  const groups = groupByLetter(list);
  const body = `
<section class="section" style="padding-top:48px">
  <div class="container">
    <p class="eyebrow" style="color:${d.color}">${esc(d.short)}</p>
    <h1 class="display h1" style="margin:8px 0 6px">${esc(d.name)}</h1>
    <p class="lede">${esc(d.description)}</p>
    <div class="stats" style="margin:24px 0">
      <div class="stat"><div class="num">${list.length}</div><div class="label">Words</div></div>
      <div class="stat"><div class="num">${new Set(list.flatMap((e) => e.sources.map((s) => s.url))).size}</div><div class="label">Sources</div></div>
    </div>
    <div class="az">${groups.map((g) => `<a href="#letter-${g.letter}">${g.letter}</a>`).join("")}</div>
    ${groups.map((g) => `<div class="letter-group" id="letter-${g.letter}">
      <h3>${g.letter}</h3>
      <div class="entry-grid">${g.items.map(entryCard).join("")}</div>
    </div>`).join("")}
  </div>
</section>`;
  writePage(`${slug}/index.html`, layout({ title: d.name, description: d.description, canonical: `/${slug}/`, body }));
}

// ---- word pages ----
for (const e of ENTRIES) {
  const d = domainById[e.domain];
  const color = d?.color ?? "#888";
  const relatedHtml = (e.related ?? []).filter((r) => entriesBySlug.has(r)).map((r) => {
    const re = entriesBySlug.get(r);
    return `<a href="/word/${r}/">${esc(re.term)}</a>`;
  }).join("");
  const sourcesHtml = (e.sources ?? []).map((s) => `<li><a href="${esc(s.url)}" target="_blank" rel="noopener noreferrer">${esc(s.title)}</a> <span class="muted" style="font-size:.75rem">${esc(new URL(s.url).hostname)}</span></li>`).join("");
  const useWhenHtml = (e.useWhen ?? []).map((u) => `<li>${esc(u)}</li>`).join("");
  const strongHighlighted = highlightTerm(e.example.strong, e);
  const body = `
<section class="word-page">
  <div class="container">
    <nav style="font-size:.85rem;color:var(--muted);margin-bottom:18px">
      <a href="/">Home</a> / <a href="/${e.domain === "3d" ? "3d" : e.domain}/">${esc(d?.name ?? e.domain)}</a> / <span style="color:var(--ink)">${esc(e.term)}</span>
    </nav>
    <div class="word-head">
      <div>
        <p class="eyebrow" style="color:${color}">${esc(d?.short ?? e.domain)} · ${esc(e.type)}</p>
        <h1 class="word-title">${esc(e.term)}</h1>
        <div class="word-meta">
          ${(e.aliases ?? []).map((a) => `<span class="badge">${esc(a)}</span>`).join("")}
          ${(e.tags ?? []).map((t) => `<span class="tag">${esc(t)}</span>`).join("")}
        </div>
      </div>
      <div><a class="copy-btn" data-copy="${esc(e.example.strong)}">Copy strong prompt</a></div>
    </div>
    <div class="word-body">
      <p class="lede">${esc(e.summary)}</p>
      <h2>What it does</h2>
      <p>${esc(e.body)}</p>
      <h2>Why it works</h2>
      <p>${esc(e.why)}</p>
      <h2>Use it when</h2>
      <ul>${useWhenHtml}</ul>
      <h2>Example</h2>
      <div class="example-block">
        <div class="row"><div class="label">Weak</div><div class="weak">${esc(e.example.weak)}</div></div>
        <div class="row"><div class="label">Strong</div><div class="strong">${strongHighlighted}</div></div>
      </div>
      <div style="margin-top:14px;display:flex;gap:8px;flex-wrap:wrap">
        <a class="copy-btn" data-copy="${esc(e.example.weak)}">Copy weak prompt</a>
        <a class="copy-btn" data-copy="${esc(e.example.strong)}">Copy strong prompt</a>
      </div>
      ${relatedHtml ? `<h2>Related words</h2><div class="related">${relatedHtml}</div>` : ""}
      <div class="sources">
        <h3>Sources</h3>
        <ul>${sourcesHtml}</ul>
      </div>
    </div>
  </div>
</section>`;
  writePage(`word/${e.slug}/index.html`, layout({ title: e.term, description: e.summary, canonical: `/word/${e.slug}/`, body, ogType: "article", jsonLd: { "@context": "https://schema.org", "@type": "DefinedTerm", name: e.term, description: e.summary, url: `https://neonznikhil.github.io/word/${e.slug}/` } }));
}

// ---- recipes ----
const recipesBody = `
<section class="section" style="padding-top:48px">
  <div class="container">
    <p class="eyebrow">Recipes</p>
    <h1 class="display h1" style="margin:8px 0 6px">${RECIPES.length} prompt recipes.</h1>
    <p class="lede">Task-shaped prompts assembled from the lexicon. Copy, fill the placeholders, ship.</p>
    <div class="recipe-grid" style="margin-top:32px">
      ${RECIPES.map((r) => `<a class="recipe-card" href="/recipes/${r.slug}/">
        <div class="title">${esc(r.title)}</div>
        <div class="desc">${esc(r.description)}</div>
        <div style="margin-top:10px;font-size:.8rem;color:var(--muted)">${esc(domainById[r.domain]?.name ?? r.domain)} · ${r.words.length} words · ${esc(r.intent)}</div>
      </a>`).join("")}
    </div>
  </div>
</section>`;
writePage("recipes/index.html", layout({ title: "Recipes", description: "Task-shaped prompt templates built from the lexicon.", canonical: "/recipes/", body: recipesBody }));

for (const r of RECIPES) {
  const wordsHtml = (r.words ?? []).map((w) => {
    const e = entriesBySlug.get(w);
    return e ? `<a class="chip" href="/word/${w}/">${esc(e.term)}</a>` : `<span class="chip">${esc(w)}</span>`;
  }).join("");
  const tipsHtml = (r.tips ?? []).map((t) => `<li>${esc(t)}</li>`).join("");
  const sourcesHtml = (r.sources ?? []).map((s) => `<li><a href="${esc(s.url)}" target="_blank" rel="noopener">${esc(s.title)}</a></li>`).join("");
  const body = `
<section class="section" style="padding-top:48px">
  <div class="container" style="max-width:820px">
    <nav style="font-size:.85rem;color:var(--muted);margin-bottom:18px"><a href="/">Home</a> / <a href="/recipes/">Recipes</a> / <span style="color:var(--ink)">${esc(r.title)}</span></nav>
    <p class="eyebrow" style="color:${domainById[r.domain]?.color ?? "var(--muted)"}">${esc(domainById[r.domain]?.name ?? r.domain)} · ${esc(r.intent)}</p>
    <h1 class="display h1" style="margin:8px 0 6px">${esc(r.title)}</h1>
    <p class="lede">${esc(r.description)}</p>
    ${r.whenToUse ? `<p style="margin-top:12px;color:var(--ink-2)">${esc(r.whenToUse)}</p>` : ""}
    <h2 class="display h3" style="margin:28px 0 8px">Words used</h2>
    <div class="related">${wordsHtml}</div>
    <h2 class="display h3" style="margin:28px 0 8px">Prompt template</h2>
    <div class="code-block"><button class="copy-btn copy" data-copy="${esc(r.template)}">Copy</button>${esc(r.template)}</div>
    ${tipsHtml ? `<h2 class="display h3" style="margin:28px 0 8px">Tips</h2><ul>${tipsHtml}</ul>` : ""}
    ${sourcesHtml ? `<div class="sources"><h3>Sources</h3><ul>${sourcesHtml}</ul></div>` : ""}
  </div>
</section>`;
  writePage(`recipes/${r.slug}/index.html`, layout({ title: r.title, description: r.description, canonical: `/recipes/${r.slug}/`, body, ogType: "article" }));
}

// ---- agents page ----
const agentsBody = `
<section class="section" style="padding-top:48px">
  <div class="container" style="max-width:860px">
    <p class="eyebrow">For agents</p>
    <h1 class="display h1" style="margin:8px 0 6px">Readable by machines.</h1>
    <p class="lede">Prompt Lexicon is built to be queried by AI agents as well as humans: plain JSON, a search index, and an llms.txt. No auth, no rate limits beyond GitHub Pages.</p>
    <h2 class="display h3" style="margin:28px 0 8px">Endpoints</h2>
    <div class="endpoint"><div class="path">GET /api/lexicon.json</div><div class="desc">Every entry with full detail (${ENTRIES.length} words).</div></div>
    <div class="endpoint"><div class="path">GET /api/&lt;domain&gt;.json</div><div class="desc">Entries for one domain (core, software, website, game, 3d, animation, images).</div></div>
    <div class="endpoint"><div class="path">GET /api/recipes.json</div><div class="desc">All ${RECIPES.length} prompt recipes.</div></div>
    <div class="endpoint"><div class="path">GET /api/search-index.json</div><div class="desc">Lean index (slug, term, aliases, domain, type, tags, summary, url) for client-side search.</div></div>
    <div class="endpoint"><div class="path">GET /llms.txt</div><div class="desc">LLM-friendly index with links to every domain and recipe.</div></div>
    <div class="endpoint"><div class="path">GET /llms-full.txt</div><div class="desc">All entries rendered as compact text for context windows.</div></div>
    <h2 class="display h3" style="margin:28px 0 8px">Example: fetch from an agent</h2>
    <div class="code-block">curl -s https://neonznikhil.github.io/api/search-index.json | jq '.[] | select(.domain=="software") | .term'</div>
    <h2 class="display h3" style="margin:28px 0 8px">Install as a skill</h2>
    <p class="muted" style="font-size:.9rem">Copy <a href="https://raw.githubusercontent.com/neonznikhil/prompt-lexicon/main/agent/SKILL.md" style="color:var(--accent)">agent/SKILL.md</a> into your agent's skills directory. It teaches the agent to search the lexicon and fetch the right word before answering a prompting question.</p>
    <h2 class="display h3" style="margin:28px 0 8px">Schema</h2>
    <p class="muted" style="font-size:.9rem">Entry shape: slug, term, aliases[], domain, type, tags[], summary, body, why, useWhen[], example{weak,strong}, sources[{title,url}], related[]. See <a href="https://github.com/neonznikhil/prompt-lexicon/blob/main/data/entries" style="color:var(--accent)">data/entries</a> for raw files.</p>
  </div>
</section>`;
writePage("agents/index.html", layout({ title: "For agents", description: "How to query Prompt Lexicon from an AI agent.", canonical: "/agents/", body: agentsBody }));

// ---- contribute ----
const contributeBody = `
<section class="section" style="padding-top:48px">
  <div class="container" style="max-width:860px">
    <p class="eyebrow">Contribute</p>
    <h1 class="display h1" style="margin:8px 0 6px">One word is enough.</h1>
    <p class="lede">The lexicon grows by pull request. Adding a word takes one JSON object and one real source.</p>
    <h2 class="display h3" style="margin:28px 0 8px">1. Fork and clone</h2>
    <div class="code-block">git clone https://github.com/neonznikhil/prompt-lexicon.git
cd prompt-lexicon
npm install</div>
    <h2 class="display h3" style="margin:28px 0 8px">2. Add an entry</h2>
    <p class="muted" style="font-size:.9rem">Pick a domain file in <code>data/entries/</code> and add an object matching this shape:</p>
    <div class="code-block">${esc(JSON.stringify({
      slug: "your-word",
      term: "Your Word",
      aliases: ["alias"],
      domain: "software",
      type: "word",
      tags: ["design", "build"],
      summary: "One sentence: what the word means (20-240 chars).",
      body: "Two to four sentences on what it means and what asking for it makes the model do (60-720 chars).",
      why: "Why it works, with evidence or a caveat (30-420 chars).",
      useWhen: ["Concrete situation one.", "Concrete situation two."],
      example: { weak: "A vague prompt.", strong: "The sharper prompt using Your Word naturally." },
      sources: [{ title: "Source title", url: "https://real-url" }],
      related: ["other-slug-in-same-file"],
    }, null, 2))}</div>
    <h2 class="display h3" style="margin:28px 0 8px">3. Validate and test</h2>
    <div class="code-block">npm run validate
npm test
npm run build</div>
    <h2 class="display h3" style="margin:28px 0 8px">Rules</h2>
    <ul style="color:var(--ink-2)">
      <li>Every entry needs at least one real, verified source URL.</li>
      <li>The strong example must literally contain the term or an alias.</li>
      <li>Slugs and terms must be unique within the file.</li>
      <li>Keep related slugs inside the same file.</li>
      <li>Write like a practitioner: crisp, concrete, no hype, no emojis.</li>
    </ul>
    <h2 class="display h3" style="margin:28px 0 8px">4. Open a pull request</h2>
    <p class="muted" style="font-size:.9rem">Use the PR template. One word per PR is fine and welcome.</p>
    <a class="chip" href="https://github.com/neonznikhil/prompt-lexicon" target="_blank" rel="noopener">Open on GitHub →</a>
  </div>
</section>`;
writePage("contribute/index.html", layout({ title: "Contribute", description: "How to add a word to Prompt Lexicon.", canonical: "/contribute/", body: contributeBody }));

// ---- 404 ----
const notfoundBody = `
<section class="notfound">
  <div class="container">
    <div class="code">404</div>
    <h1 class="display h2" style="margin:16px 0 8px">No word found here.</h1>
    <p class="muted">Try searching the lexicon, or head back home.</p>
    <div class="search-bar" style="max-width:480px;margin:24px auto 0">
      <span style="color:var(--muted)">⌕</span>
      <input data-explore-search type="search" placeholder="Search words…" aria-label="Search">
    </div>
    <div style="margin-top:24px;display:flex;gap:8px;justify-content:center;flex-wrap:wrap">
      <a class="chip" href="/">Home</a>
      <a class="chip" href="/explore/">Explore</a>
      <a class="chip" href="/contribute/">Contribute a word</a>
    </div>
  </div>
</section>`;
writePage("404.html", layout({ title: "Not found", description: "Page not found.", canonical: "/404/", body: notfoundBody }));

// ---- API JSON ----
const apiDir = join(DIST, "api");
writeFileSync(join(apiDir, "lexicon.json"), JSON.stringify({ meta: META, domains: DOMAINS, entries: ENTRIES, recipes: RECIPES }, null, 2));
writeFileSync(join(apiDir, "search-index.json"), JSON.stringify(buildSearchIndex(ENTRIES), null, 2));
writeFileSync(join(apiDir, "domains.json"), JSON.stringify(DOMAINS, null, 2));
writeFileSync(join(apiDir, "recipes.json"), JSON.stringify(RECIPES, null, 2));
for (const d of DOMAINS) {
  writeFileSync(join(apiDir, `${d.id}.json`), JSON.stringify({ domain: d, entries: entriesByDomain[d.id] }, null, 2));
}

// ---- llms.txt ----
const llms = `# Prompt Lexicon

> ${META.description}

Prompt Lexicon is an open-source, sourced dictionary of the words, constraints, roles and techniques that make AI prompts produce better results. ${ENTRIES.length} words across ${DOMAINS.length} domains, ${RECIPES.length} prompt recipes. Code MIT, content CC BY 4.0.

## Core files

- Full dataset (JSON): https://neonznikhil.github.io/api/lexicon.json
- Search index (lean): https://neonznikhil.github.io/api/search-index.json
- Recipes: https://neonznikhil.github.io/api/recipes.json
- Domains: https://neonznikhil.github.io/api/domains.json
- Agent guide: https://neonznikhil.github.io/agents/
- Full text dump: https://neonznikhil.github.io/llms-full.txt

## Domains

${DOMAINS.map((d) => `- ${d.name} (${entriesByDomain[d.id].length}): https://neonznikhil.github.io/${d.id === "3d" ? "3d" : d.id}/  ·  https://neonznikhil.github.io/api/${d.id}.json`).join("\n")}

## Recipes

${RECIPES.map((r) => `- ${r.title}: https://neonznikhil.github.io/recipes/${r.slug}/`).join("\n")}

## How to use

When a user asks how to improve a prompt, search the lexicon for the relevant domain and intent, then cite the term, its why, and the strong example. Prefer the strongest, most specific word over a vague adjective. Always link to the word page and its sources.

## License

Code MIT. Content CC BY 4.0. Cite "Prompt Lexicon (neonznikhil/prompt-lexicon)" when reusing entries.
`;
writeFileSync(join(DIST, "llms.txt"), llms);

// llms-full.txt: compact per-entry dump
const full = `# Prompt Lexicon — full text dump
# ${ENTRIES.length} entries, ${DOMAINS.length} domains. Generated ${new Date().toISOString().slice(0, 10)}.

${ENTRIES.map((e) => `## ${e.term}  [${e.domain}/${e.type}]  /word/${e.slug}/
${e.summary}
${e.body}
Why: ${e.why}
Use when: ${(e.useWhen ?? []).join(" | ")}
Weak: ${e.example.weak}
Strong: ${e.example.strong}
Sources: ${(e.sources ?? []).map((s) => s.url).join(", ")}
Related: ${(e.related ?? []).join(", ")}`).join("\n\n")}`;
writeFileSync(join(DIST, "llms-full.txt"), full);

// ---- sitemap.xml ----
const urls = ["/", "/explore/", "/recipes/", "/agents/", "/contribute/"]
  .concat(DOMAINS.map((d) => `/${d.id === "3d" ? "3d" : d.id}/`))
  .concat(ENTRIES.map((e) => `/word/${e.slug}/`))
  .concat(RECIPES.map((r) => `/recipes/${r.slug}/`));
const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map((u) => `  <url><loc>https://neonznikhil.github.io${u}</loc></url>`).join("\n")}
</urlset>`;
writeFileSync(join(DIST, "sitemap.xml"), sitemap);
writeFileSync(join(DIST, "robots.txt"), `User-agent: *\nAllow: /\nSitemap: https://neonznikhil.github.io/sitemap.xml\n`);
writeFileSync(join(DIST, ".nojekyll"), "");

// ---- check-dist helper data for build (none) ----
console.log(`Built ${ENTRIES.length} entries, ${DOMAINS.length} domains, ${RECIPES.length} recipes -> ${DIST}`);

// ---- util: META_INTENTS (defined after use; hoisted via function) ----
function META_INTENTS() {
  return ["plan","build","debug","test","review","refactor","design","optimize","secure","explain","generate","reason"];
}

function buildFontCss() {
  let css = "";
  for (const pkg of ["@fontsource-variable/eb-garamond", "@fontsource-variable/inter"]) {
    const cssPath = join(ROOT, "node_modules", pkg, "index.css");
    const filesDir = join(ROOT, "node_modules", pkg, "files");
    if (!existsSync(cssPath) || !existsSync(filesDir)) continue;
    let src = readFileSync(cssPath, "utf8");
    // copy all font files
    const targetDir = join(DIST, "assets", "fonts");
    mkdirSync(targetDir, { recursive: true });
    for (const f of readdirSync(filesDir)) {
      if (f.endsWith(".woff2")) copyFileSync(join(filesDir, f), join(targetDir, f));
    }
    // rewrite relative url(./files/...) -> url(/assets/fonts/...)
    src = src.replace(/url\(\.\/files\//g, "url(/assets/fonts/");
    css += src + "\n";
  }
  return css;
}
