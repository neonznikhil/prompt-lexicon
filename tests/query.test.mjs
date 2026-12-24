import test from "node:test";
import assert from "node:assert/strict";
import { buildSearchIndex, filterEntries, groupByLetter, highlightTerm, scoreEntry, wordOfDay } from "../src/lib/query.mjs";
import { validEntry, validEntryTwo } from "./fixtures.mjs";

const entries = [
  validEntry,
  validEntryTwo,
  {
    ...validEntry,
    slug: "rim-light",
    term: "Rim light",
    aliases: ["edge light"],
    domain: "images",
    type: "technique",
    tags: ["generate", "design"],
    summary: "A light placed behind the subject so its edges glow against a darker background.",
    body: "Rim lighting separates a subject from its background by tracing the outline with light. Portrait photographers use it to add depth and drama without flattening the face.",
    why: "Models trained on photography captions learned this term precisely, so asking for rim light reliably adds the bright outline.",
    useWhen: ["A portrait looks flat against a dark backdrop.", "You need the subject to separate from the background."],
    example: {
      weak: "A nice portrait photo.",
      strong: "A studio portrait with rim light tracing the shoulders, shallow depth of field.",
    },
    sources: [{ title: "Photography guide", url: "https://example.com/rim-light" }],
  },
];

test("filterEntries filters by domain, intent and type", () => {
  assert.equal(filterEntries(entries, { domain: "images" }).length, 1);
  assert.equal(filterEntries(entries, { intent: "test" }).length, 1);
  assert.equal(filterEntries(entries, { type: "constraint" }).length, 1);
  assert.equal(filterEntries(entries, {}).length, 3);
  assert.equal(filterEntries(entries, { domain: "game" }).length, 0);
});

test("search ranks an exact term match first and requires every token to match", () => {
  const results = filterEntries(entries, { query: "deterministic" });
  assert.equal(results[0].slug, "deterministic");
  assert.equal(filterEntries(entries, { query: "deterministic nonexistentword" }).length, 0);
  assert.equal(filterEntries(entries, { query: "regression test" })[0].slug, "regression-test");
});

test("search matches aliases and slug words", () => {
  assert.ok(scoreEntry(entries[2], "edge light") > 0);
  assert.equal(filterEntries(entries, { query: "rim" })[0].slug, "rim-light");
  assert.equal(filterEntries(entries, { query: "!!!" }).length, 0);
});

test("highlightTerm wraps the term in <mark> and escapes HTML", () => {
  const html = highlightTerm('Make it deterministic <script>alert(1)</script> now', validEntry);
  assert.match(html, /<mark>deterministic<\/mark>/i);
  assert.ok(!html.includes("<script>"));
  assert.ok(highlightTerm("nothing here", validEntry).includes("nothing here"));
});

test("buildSearchIndex produces lean browser records with urls", () => {
  const index = buildSearchIndex(entries);
  assert.equal(index[0].url, "/word/deterministic/");
  assert.deepEqual(index[0].aliases, ["determinism"]);
  assert.ok(!("body" in index[0]));
});

test("groupByLetter groups A-Z then symbols", () => {
  const groups = groupByLetter(entries);
  assert.deepEqual(groups.map((g) => g.letter), ["D", "R"]);
  assert.equal(groups[0].items[0].term, "Deterministic");
});

test("wordOfDay is deterministic for a date and varies across the set", () => {
  const d1 = new Date("2026-12-24T10:00:00Z");
  const d2 = new Date("2026-12-24T23:59:00Z");
  assert.equal(wordOfDay(entries, d1).slug, wordOfDay(entries, d2).slug);
  const picks = new Set();
  for (let i = 0; i < entries.length; i++) {
    picks.add(wordOfDay(entries, new Date(Date.UTC(2026, 0, 1 + i))).slug);
  }
  assert.ok(picks.size > 1);
  assert.equal(wordOfDay([], d1), null);
});
