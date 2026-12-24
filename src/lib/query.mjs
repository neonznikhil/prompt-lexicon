/**
 * Shared query logic for Prompt Lexicon.
 * Used by the static builder (scripts/build.mjs) and unit tests.
 * The browser bundle (src/assets/app.js) implements the same scoring in
 * vanilla JS so the site needs no framework or bundler.
 */
import { ENTRY_TYPES, INTENTS } from "../../scripts/validate-data.mjs";

export { ENTRY_TYPES, INTENTS };

export function normalize(value) {
  return String(value ?? "")
    .toLowerCase()
    .replace(/[’‘]/g, "'")
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .trim();
}

export function escapeHtml(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function needlesFor(entry) {
  const raw = [entry.term, ...(Array.isArray(entry.aliases) ? entry.aliases : [])].filter(
    (v) => typeof v === "string" && v.trim().length > 1,
  );
  return raw.map((v) => ({ raw: v.trim(), norm: normalize(v) })).sort((a, b) => b.raw.length - a.raw.length);
}

/** Wrap the first occurrence of the term (or longest alias) in <mark>. Escapes HTML first. */
export function highlightTerm(text, entry) {
  const source = String(text ?? "");
  const escaped = escapeHtml(source);
  const lower = normalize(source);
  for (const needle of needlesFor(entry)) {
    const idx = lower.indexOf(needle.norm);
    if (idx === -1) continue;
    // Map normalized index back approximately: normalization only strips accents,
    // positions are close enough for display highlighting on plain ASCII text.
    const slice = escapeHtml(source.slice(idx, idx + needle.raw.length));
    const before = escapeHtml(source.slice(0, idx));
    const after = escapeHtml(source.slice(idx + needle.raw.length));
    return `${before}<mark>${slice}</mark>${after}`;
  }
  return escaped;
}

export function buildSearchIndex(entries) {
  return entries.map((e) => ({
    slug: e.slug,
    term: e.term,
    aliases: e.aliases ?? [],
    domain: e.domain,
    type: e.type,
    tags: e.tags ?? [],
    summary: e.summary,
    url: `/word/${e.slug}/`,
  }));
}

/**
 * Score one entry against a free-text query. Returns 0 when any query token
 * fails to match (AND semantics), otherwise a positive score where exact
 * term matches beat alias beats summary beats tags beats body.
 */
export function scoreEntry(entry, query) {
  const q = normalize(query);
  if (!q) return 1;
  const tokens = q.split(/\s+/).filter(Boolean);
  const fields = [
    { text: normalize(entry.term), weight: 10 },
    { text: (entry.aliases ?? []).map(normalize).join(" \n"), weight: 6 },
    { text: normalize(entry.summary), weight: 3 },
    { text: (entry.tags ?? []).join(" "), weight: 2 },
    { text: normalize(`${entry.body ?? ""} ${entry.why ?? ""}`), weight: 1 },
    { text: normalize(entry.slug), weight: 8 },
  ];
  let score = 0;
  for (const token of tokens) {
    let best = 0;
    for (const f of fields) {
      if (f.text === token) best = Math.max(best, f.weight * 3);
      else if (f.text.split(/[\s\-/]+/).some((w) => w.startsWith(token))) best = Math.max(best, f.weight * 2);
      else if (f.text.includes(token)) best = Math.max(best, f.weight);
    }
    if (best === 0) return 0;
    score += best;
  }
  // Exact phrase in term = strong signal.
  if (normalize(entry.term).includes(q)) score += 25;
  return score;
}

export function filterEntries(entries, { query = "", domain = "all", intent = "all", type = "all", sort = "relevance" } = {}) {
  const list = entries.filter((e) => {
    if (domain !== "all" && e.domain !== domain) return false;
    if (intent !== "all" && !(e.tags ?? []).includes(intent)) return false;
    if (type !== "all" && e.type !== type) return false;
    return true;
  });
  const q = String(query ?? "").trim();
  if (q) {
    return list
      .map((e) => ({ entry: e, score: scoreEntry(e, q) }))
      .filter((x) => x.score > 0)
      .sort((a, b) => b.score - a.score || a.entry.term.localeCompare(b.entry.term))
      .map((x) => x.entry);
  }
  const byTerm = [...list].sort((a, b) => a.term.localeCompare(b.term));
  if (sort === "domain") {
    return byTerm.sort((a, b) => a.domain.localeCompare(b.domain) || a.term.localeCompare(b.term));
  }
  return byTerm;
}

export function groupByLetter(entries) {
  const groups = new Map();
  const sorted = [...entries].sort((a, b) => a.term.localeCompare(b.term));
  for (const e of sorted) {
    const ch = (e.term.trim()[0] ?? "#").toUpperCase();
    const key = /[A-Z]/.test(ch) ? ch : "#";
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(e);
  }
  return [...groups.entries()].sort((a, b) => a[0].localeCompare(b[0])).map(([letter, items]) => ({ letter, items }));
}

/** Deterministic word-of-the-day: same calendar date (UTC) always picks the same entry. */
export function wordOfDay(entries, date = new Date()) {
  if (!entries.length) return null;
  const sorted = [...entries].sort((a, b) => a.slug.localeCompare(b.slug));
  const start = Date.UTC(date.getUTCFullYear(), 0, 0);
  const day = Math.floor((Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()) - start) / 86400000);
  return sorted[day % sorted.length];
}
