#!/usr/bin/env node
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";

const DIST = join(process.cwd(), "dist");
const must = [
  "index.html",
  "explore/index.html",
  "404.html",
  "llms.txt",
  "llms-full.txt",
  "sitemap.xml",
  "robots.txt",
  "assets/global.css",
  "assets/app.js",
  "api/lexicon.json",
  "api/search-index.json",
  "api/recipes.json",
  "api/domains.json",
  "api/core.json",
  "api/software.json",
  "api/website.json",
  "api/game.json",
  "api/3d.json",
  "api/animation.json",
  "api/images.json",
];
let bad = 0;
for (const f of must) {
  if (!existsSync(join(DIST, f))) { console.error("MISSING", f); bad++; }
}
// spot-check JSON parse + counts
try {
  const lex = JSON.parse(readFileSync(join(DIST, "api/lexicon.json"), "utf8"));
  if (!Array.isArray(lex.entries) || lex.entries.length < 100) { console.error("lexicon.json has too few entries:", lex.entries?.length); bad++; }
  const idx = JSON.parse(readFileSync(join(DIST, "api/search-index.json"), "utf8"));
  if (!Array.isArray(idx) || idx.length !== lex.entries.length) { console.error("search-index mismatch"); bad++; }
  const llms = readFileSync(join(DIST, "llms.txt"), "utf8");
  if (!llms.includes("Prompt Lexicon")) { console.error("llms.txt malformed"); bad++; }
} catch (e) { console.error("JSON/parse error:", e.message); bad++; }
// at least one word page
// check a few entry pages exist
try {
  const lex = JSON.parse(readFileSync(join(DIST, "api/lexicon.json"), "utf8"));
  for (const e of lex.entries.slice(0, 5)) {
    if (!existsSync(join(DIST, "word", e.slug, "index.html"))) { console.error("MISSING word page", e.slug); bad++; }
  }
  for (const r of lex.recipes ?? []) {
    if (!existsSync(join(DIST, "recipes", r.slug, "index.html"))) { console.error("MISSING recipe page", r.slug); bad++; }
  }
} catch {}
if (bad) { console.error(`check-dist: ${bad} failure(s)`); process.exit(1); }
console.log("check-dist: OK");
