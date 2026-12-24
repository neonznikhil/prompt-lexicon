#!/usr/bin/env node
/**
 * Prompt Lexicon data validator — zero dependencies.
 *
 *   node scripts/validate-data.mjs                     # validate the whole dataset
 *   node scripts/validate-data.mjs --file <path>       # subset mode (used by contributors/agents)
 *
 * Exports the validation functions so tests can import them directly.
 */
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { basename, dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

export const ENTRY_TYPES = [
  "technique",
  "word",
  "phrase",
  "constraint",
  "role",
  "format",
  "parameter",
  "principle",
];

export const INTENTS = [
  "plan",
  "build",
  "debug",
  "test",
  "review",
  "refactor",
  "design",
  "optimize",
  "secure",
  "explain",
  "generate",
  "reason",
];

export const DOMAIN_IDS = ["core", "software", "website", "game", "3d", "animation", "images"];

export const LIMITS = {
  slug: [2, 64],
  term: [1, 80],
  alias: [1, 80],
  aliasCount: 6,
  tags: [1, 4],
  summary: [20, 240],
  body: [60, 720],
  why: [30, 420],
  useWhen: [2, 4],
  useWhenItem: [8, 180],
  weak: [8, 320],
  strong: [20, 700],
  sources: [1, 4],
  sourceTitle: [3, 140],
  related: 6,
  relatedItem: [2, 64],
};

const SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const PLACEHOLDER_RE = /\{\{\s*[a-zA-Z0-9_]+\s*\}\}/;

const isString = (v) => typeof v === "string" && v.trim().length > 0;
const isPlainObject = (v) => v !== null && typeof v === "object" && !Array.isArray(v);

function checkLength(errors, where, value, [min, max]) {
  if (typeof value !== "string") {
    errors.push(`${where}: must be a string`);
    return;
  }
  const len = value.trim().length;
  if (len < min || len > max) {
    errors.push(`${where}: length ${len} is outside ${min}–${max} characters`);
  }
}

function isHttpUrl(value) {
  if (!isString(value)) return false;
  try {
    const u = new URL(value);
    return u.protocol === "http:" || u.protocol === "https:";
  } catch {
    return false;
  }
}

function validateSource(errors, where, src) {
  if (!isPlainObject(src)) {
    errors.push(`${where}: must be an object { title, url }`);
    return;
  }
  checkLength(errors, `${where}.title`, src.title, LIMITS.sourceTitle);
  if (!isHttpUrl(src.url)) {
    errors.push(`${where}.url: must be a valid http(s) URL (got ${JSON.stringify(src.url)})`);
  }
}

/** Validate one entry. Returns an array of error strings (empty = valid). */
export function validateEntry(entry, index = 0) {
  const errors = [];
  const at = (key) => `entries[${index}]${entry && isString(entry.slug) ? ` (§${entry.slug})` : ""}.${key}`;
  if (!isPlainObject(entry)) return [`entries[${index}]: must be an object`];

  // slug
  if (!isString(entry.slug) || !SLUG_RE.test(entry.slug)) {
    errors.push(`${at("slug")}: must be kebab-case matching ${SLUG_RE}`);
  } else {
    checkLength(errors, at("slug"), entry.slug, LIMITS.slug);
  }

  // term
  checkLength(errors, at("term"), entry.term, LIMITS.term);
  if (isString(entry.term) && /[<>]/.test(entry.term)) {
    errors.push(`${at("term")}: must be plain text (no HTML)`);
  }

  // aliases (optional)
  if (entry.aliases !== undefined) {
    if (!Array.isArray(entry.aliases)) {
      errors.push(`${at("aliases")}: must be an array of strings`);
    } else {
      if (entry.aliases.length > LIMITS.aliasCount) {
        errors.push(`${at("aliases")}: at most ${LIMITS.aliasCount} aliases`);
      }
      entry.aliases.forEach((a, i) => checkLength(errors, `${at(`aliases[${i}]`)}`, a, LIMITS.alias));
    }
  }

  // domain / type / tags
  if (!DOMAIN_IDS.includes(entry.domain)) {
    errors.push(`${at("domain")}: must be one of ${DOMAIN_IDS.join(", ")}`);
  }
  if (!ENTRY_TYPES.includes(entry.type)) {
    errors.push(`${at("type")}: must be one of ${ENTRY_TYPES.join(", ")}`);
  }
  if (!Array.isArray(entry.tags) || entry.tags.length < LIMITS.tags[0] || entry.tags.length > LIMITS.tags[1]) {
    errors.push(`${at("tags")}: must have ${LIMITS.tags[0]}–${LIMITS.tags[1]} intent tags`);
  } else {
    const seen = new Set();
    for (const tag of entry.tags) {
      if (!INTENTS.includes(tag)) {
        errors.push(`${at("tags")}: unknown intent "${tag}" (allowed: ${INTENTS.join(", ")})`);
      } else if (seen.has(tag)) {
        errors.push(`${at("tags")}: duplicate tag "${tag}"`);
      }
      seen.add(tag);
    }
  }

  // prose
  checkLength(errors, at("summary"), entry.summary, LIMITS.summary);
  checkLength(errors, at("body"), entry.body, LIMITS.body);
  checkLength(errors, at("why"), entry.why, LIMITS.why);

  if (!Array.isArray(entry.useWhen) || entry.useWhen.length < LIMITS.useWhen[0] || entry.useWhen.length > LIMITS.useWhen[1]) {
    errors.push(`${at("useWhen")}: must have ${LIMITS.useWhen[0]}–${LIMITS.useWhen[1]} items`);
  } else {
    entry.useWhen.forEach((u, i) => checkLength(errors, `${at(`useWhen[${i}]`)}`, u, LIMITS.useWhenItem));
  }

  // example
  if (!isPlainObject(entry.example)) {
    errors.push(`${at("example")}: must be an object { weak, strong }`);
  } else {
    checkLength(errors, at("example.weak"), entry.example.weak, LIMITS.weak);
    checkLength(errors, at("example.strong"), entry.example.strong, LIMITS.strong);
  }

  // sources
  if (!Array.isArray(entry.sources) || entry.sources.length < LIMITS.sources[0] || entry.sources.length > LIMITS.sources[1]) {
    errors.push(`${at("sources")}: must have ${LIMITS.sources[0]}–${LIMITS.sources[1]} sources`);
  } else {
    entry.sources.forEach((s, i) => validateSource(errors, `${at(`sources[${i}]`)}`, s));
    const urls = entry.sources.map((s) => (isPlainObject(s) ? s.url : null)).filter(Boolean);
    if (new Set(urls).size !== urls.length) errors.push(`${at("sources")}: duplicate source URLs`);
  }

  // related (optional)
  if (entry.related !== undefined) {
    if (!Array.isArray(entry.related)) {
      errors.push(`${at("related")}: must be an array of slugs`);
    } else {
      if (entry.related.length > LIMITS.related) {
        errors.push(`${at("related")}: at most ${LIMITS.related} related slugs`);
      }
      entry.related.forEach((r, i) => {
        checkLength(errors, `${at(`related[${i}]`)}`, r, LIMITS.relatedItem);
        if (isString(r) && !SLUG_RE.test(r)) errors.push(`${at(`related[${i}]`)}: must be a kebab-case slug`);
        if (r === entry.slug) errors.push(`${at("related")}: an entry cannot relate to itself`);
      });
      if (new Set(entry.related).size !== entry.related.length) {
        errors.push(`${at("related")}: duplicate slugs`);
      }
    }
  }

  return errors;
}

/** Validate an entries JSON array in isolation (file scope: duplicate slug/term checks inside the file). */
export function validateEntriesFile(entries, label = "entries") {
  const errors = [];
  if (!Array.isArray(entries)) return [`${label}: top-level value must be a JSON array of entries`];
  if (entries.length === 0) return [`${label}: file is empty`];

  const slugs = new Map();
  const terms = new Map();
  entries.forEach((entry, i) => {
    const e = validateEntry(entry, i);
    errors.push(...e.map((msg) => `${label}: ${msg}`));
    if (isPlainObject(entry)) {
      if (isString(entry.slug)) {
        const key = entry.slug.trim().toLowerCase();
        if (slugs.has(key)) errors.push(`${label}: duplicate slug "${entry.slug}" (entries ${slugs.get(key)} and ${i})`);
        else slugs.set(key, i);
      }
      if (isString(entry.term)) {
        const key = entry.term.trim().toLowerCase();
        if (terms.has(key)) errors.push(`${label}: duplicate term "${entry.term}" (entries ${terms.get(key)} and ${i})`);
        else terms.set(key, i);
      }
    }
  });
  return errors;
}

/** Validate a recipes JSON array. If knownSlugs is given, every recipe word must exist. */
export function validateRecipesFile(recipes, knownSlugs = null, label = "recipes") {
  const errors = [];
  if (!Array.isArray(recipes)) return [`${label}: top-level value must be a JSON array`];
  const slugs = new Set();
  recipes.forEach((r, i) => {
    const at = (k) => `${label}[${i}]${isPlainObject(r) && isString(r.slug) ? ` (§${r.slug})` : ""}.${k}`;
    if (!isPlainObject(r)) {
      errors.push(`${label}[${i}]: must be an object`);
      return;
    }
    if (!isString(r.slug) || !SLUG_RE.test(r.slug)) errors.push(`${at("slug")}: must be kebab-case`);
    else if (slugs.has(r.slug)) errors.push(`${at("slug")}: duplicate slug`);
    else slugs.add(r.slug);
    checkLength(errors, at("title"), r.title, [4, 90]);
    if (!DOMAIN_IDS.includes(r.domain)) errors.push(`${at("domain")}: must be one of ${DOMAIN_IDS.join(", ")}`);
    if (!INTENTS.includes(r.intent)) errors.push(`${at("intent")}: must be one of ${INTENTS.join(", ")}`);
    checkLength(errors, at("description"), r.description, [40, 360]);
    if (!isString(r.template) || r.template.trim().length < 80 || r.template.length > 3000) {
      errors.push(`${at("template")}: must be 80–3000 characters`);
    } else if (!PLACEHOLDER_RE.test(r.template)) {
      errors.push(`${at("template")}: must contain at least one {{placeholder}}`);
    }
    if (!Array.isArray(r.words) || r.words.length < 1 || r.words.length > 12) {
      errors.push(`${at("words")}: must list 1–12 entry slugs`);
    } else {
      for (const w of r.words) {
        if (!isString(w) || !SLUG_RE.test(w)) errors.push(`${at("words")}: "${w}" is not a valid slug`);
        else if (knownSlugs && !knownSlugs.has(w)) errors.push(`${at("words")}: unknown entry slug "${w}"`);
      }
      if (new Set(r.words).size !== r.words.length) errors.push(`${at("words")}: duplicate slugs`);
    }
    if (r.tips !== undefined) {
      if (!Array.isArray(r.tips) || r.tips.length > 5) errors.push(`${at("tips")}: optional array of at most 5 strings`);
      else r.tips.forEach((t, j) => checkLength(errors, `${at(`tips[${j}]`)}`, t, [8, 220]));
    }
    if (r.sources !== undefined) {
      if (!Array.isArray(r.sources) || r.sources.length > 4) errors.push(`${at("sources")}: optional array of at most 4 sources`);
      else r.sources.forEach((s, j) => validateSource(errors, `${at(`sources[${j}]`)}`, s));
    }
  });
  return errors;
}

/** Validate data/domains.json (array of domain definitions). */
export function validateDomains(domains) {
  const errors = [];
  if (!Array.isArray(domains)) return ["domains: must be an array"];
  if (domains.length !== DOMAIN_IDS.length) errors.push(`domains: expected ${DOMAIN_IDS.length} domains`);
  const seen = new Set();
  domains.forEach((d, i) => {
    if (!isPlainObject(d)) {
      errors.push(`domains[${i}]: must be an object`);
      return;
    }
    if (!DOMAIN_IDS.includes(d.id)) errors.push(`domains[${i}].id: unknown domain "${d.id}"`);
    if (seen.has(d.id)) errors.push(`domains[${i}].id: duplicate "${d.id}"`);
    seen.add(d.id);
    for (const k of ["name", "short", "tagline", "description", "color"]) {
      if (!isString(d[k])) errors.push(`domains[${i}].${k}: required string`);
    }
    if (isString(d.color) && !/^#[0-9a-fA-F]{6}$/.test(d.color)) errors.push(`domains[${i}].color: must be #rrggbb`);
  });
  for (const id of DOMAIN_IDS) if (!seen.has(id)) errors.push(`domains: missing domain "${id}"`);
  return errors;
}

/** Whole-dataset validation: global uniqueness + cross references. */
export function validateDataset({ entries, recipes = [], domains = null }) {
  const errors = [];
  const entriesErrors = validateEntriesFile(entries, "entries");
  errors.push(...entriesErrors);

  const slugIndex = new Map();
  const termIndex = new Map();
  const slugToEntry = new Map();
  entries.forEach((e, i) => {
    if (!isPlainObject(e)) return;
    if (isString(e.slug)) {
      const key = e.slug.trim().toLowerCase();
      if (slugIndex.has(key)) errors.push(`entries: duplicate slug "${e.slug}" across files (entries ${slugIndex.get(key)} and ${i})`);
      else slugIndex.set(key, i);
      slugToEntry.set(key, e);
    }
    if (isString(e.term)) {
      const key = e.term.trim().toLowerCase();
      if (termIndex.has(key)) {
        const other = termIndex.get(key);
        if (other.domain !== e.domain || other.slug !== e.slug) {
          errors.push(`entries: duplicate term "${e.term}" (${other.slug} in ${other.domain} vs ${e.slug} in ${e.domain})`);
        }
      } else termIndex.set(key, e);
    }
  });

  entries.forEach((e, i) => {
    if (!isPlainObject(e) || !Array.isArray(e.related)) return;
    e.related.forEach((r) => {
      if (isString(r) && !slugIndex.has(r)) {
        errors.push(`entries[${i}] (§${e.slug}).related: unknown slug "${r}"`);
      }
    });
  });

  const known = new Set(slugIndex.keys());
  errors.push(...validateRecipesFile(recipes, known, "recipes"));
  // recipe sources optional — validate if present already handled.

  if (domains) errors.push(...validateDomains(domains));
  return errors;
}

/** Non-fatal quality warnings (printed by the CLI, not part of failure). */
export function collectWarnings(entries) {
  const warnings = [];
  entries.forEach((e, i) => {
    if (!isPlainObject(e) || !isPlainObject(e.example)) return;
    const needles = [e.term, ...(Array.isArray(e.aliases) ? e.aliases : [])]
      .filter(isString)
      .map((s) => s.toLowerCase());
    const strong = String(e.example.strong ?? "").toLowerCase();
    if (!needles.some((n) => strong.includes(n))) {
      warnings.push(`entries[${i}] (§${e.slug}): strong example does not literally contain the term or an alias`);
    }
    if (String(e.example.weak).toLowerCase() === strong) {
      warnings.push(`entries[${i}] (§${e.slug}): weak and strong examples are identical`);
    }
  });
  return warnings;
}

// ---------------------------------------------------------------------------
// CLI
// ---------------------------------------------------------------------------
function readJson(file) {
  return JSON.parse(readFileSync(file, "utf8"));
}

function main(argv) {
  const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
  const fileArgIndex = argv.indexOf("--file");
  let errors = [];
  let warnings = [];
  let counts = {};

  if (fileArgIndex !== -1) {
    const target = resolve(argv[fileArgIndex + 1] ?? "");
    if (!existsSync(target)) {
      console.error(`File not found: ${target}`);
      process.exit(2);
    }
    const data = readJson(target);
    if (basename(target) === "recipes.json") {
      errors = validateRecipesFile(data, null, basename(target));
      counts.recipes = data.length;
    } else {
      errors = validateEntriesFile(data, basename(target));
      warnings = collectWarnings(data);
      counts.entries = data.length;
    }
    report(errors, warnings, counts, `${basename(target)} (subset mode: cross-file checks skipped)`);
    return;
  }

  const dataDir = join(root, "data");
  const entriesDir = join(dataDir, "entries");
  const domains = readJson(join(dataDir, "domains.json"));
  const recipes = readJson(join(dataDir, "recipes.json"));
  const entries = [];
  for (const file of readdirSync(entriesDir).filter((f) => f.endsWith(".json")).sort()) {
    const arr = readJson(join(entriesDir, file));
    if (Array.isArray(arr)) entries.push(...arr);
    else errors.push(`${file}: top-level value must be a JSON array`);
  }
  errors.push(...validateDataset({ entries, recipes, domains }));
  warnings = collectWarnings(entries);
  const byDomain = {};
  entries.forEach((e) => { if (e && e.domain) byDomain[e.domain] = (byDomain[e.domain] ?? 0) + 1; });
  counts = { entries: entries.length, recipes: recipes.length, byDomain };
  report(errors, warnings, counts, "full dataset");
}

function report(errors, warnings, counts, scope) {
  const out = process.stdout;
  out.write(`\nPrompt Lexicon data validation — ${scope}\n`);
  out.write(`  counts: ${JSON.stringify(counts)}\n`);
  if (warnings.length) {
    out.write(`  warnings: ${warnings.length}\n`);
    warnings.slice(0, 15).forEach((w) => out.write(`    ! ${w}\n`));
    if (warnings.length > 15) out.write(`    … and ${warnings.length - 15} more\n`);
  }
  if (errors.length) {
    out.write(`  errors: ${errors.length}\n`);
    errors.slice(0, 60).forEach((e) => out.write(`    ✗ ${e}\n`));
    if (errors.length > 60) out.write(`    … and ${errors.length - 60} more\n`);
    process.exit(1);
  }
  out.write("  ✓ valid\n\n");
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main(process.argv.slice(2));
}
