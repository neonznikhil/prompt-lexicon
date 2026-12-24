import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

import {
  validateEntry,
  validateEntriesFile,
  validateRecipesFile,
  validateDomains,
  validateDataset,
  collectWarnings,
} from "../scripts/validate-data.mjs";
import { validEntry, validEntryTwo, validRecipe } from "./fixtures.mjs";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const clone = (v) => JSON.parse(JSON.stringify(v));

test("a complete entry validates", () => {
  assert.deepEqual(validateEntry(validEntry), []);
});

test("entries file validates and catches duplicate slug", () => {
  assert.deepEqual(validateEntriesFile([validEntry, validEntryTwo]), []);
  const dupSlug = clone(validEntry);
  dupSlug.term = "Something else";
  assert.ok(validateEntriesFile([validEntry, dupSlug]).some((e) => e.includes("duplicate slug")));
});

test("duplicate terms are rejected case-insensitively", () => {
  const dup = clone(validEntry);
  dup.slug = "deterministic-two";
  dup.term = "DETERMINISTIC";
  assert.ok(validateEntriesFile([validEntry, dup]).some((e) => e.includes("duplicate term")));
});

test("slug format is enforced", () => {
  const bad = clone(validEntry);
  bad.slug = "Deterministic Property";
  assert.ok(validateEntry(bad).some((e) => e.includes("slug")));
});

test("missing or malformed sources fail", () => {
  const noSources = clone(validEntry);
  noSources.sources = [];
  assert.ok(validateEntry(noSources).some((e) => e.includes("sources")));

  const badUrl = clone(validEntry);
  badUrl.sources = [{ title: "Not a link", url: "javascript:alert(1)" }];
  assert.ok(validateEntry(badUrl).some((e) => e.includes("http(s) URL")));

  const notObject = clone(validEntry);
  notObject.sources = ["https://example.com"];
  assert.ok(validateEntry(notObject).some((e) => e.includes("must be an object")));
});

test("unknown domain, type and intent tags fail", () => {
  const e = clone(validEntry);
  e.domain = "cooking";
  e.type = "vibe";
  e.tags = ["plan", "telepathy"];
  const errs = validateEntry(e);
  assert.ok(errs.some((x) => x.includes("domain")));
  assert.ok(errs.some((x) => x.includes("type")));
  assert.ok(errs.some((x) => x.includes("unknown intent")));
});

test("length limits are enforced", () => {
  const e = clone(validEntry);
  e.summary = "Too short.";
  e.useWhen = ["only one item"];
  e.tags = [];
  const errs = validateEntry(e);
  assert.ok(errs.some((x) => x.includes("summary")));
  assert.ok(errs.some((x) => x.includes("useWhen")));
  assert.ok(errs.some((x) => x.includes("tags")));
});

test("entry cannot relate to itself, dataset flags unknown related", () => {
  const self = clone(validEntry);
  self.related = ["deterministic"];
  assert.ok(validateEntry(self).some((e) => e.includes("relate to itself")));

  const other = clone(validEntryTwo);
  other.related = ["does-not-exist"];
  const errs = validateDataset({ entries: [validEntry, other] });
  assert.ok(errs.some((e) => e.includes('unknown slug "does-not-exist"')));
});

test("dataset catches cross-file duplicate slug and cross-domain duplicate term", () => {
  const a = clone(validEntry);
  const b = clone(validEntry);
  b.domain = "core";
  const errs = validateDataset({ entries: [a, b] });
  assert.ok(errs.some((e) => e.includes("duplicate slug")));
  assert.ok(errs.some((e) => e.includes("duplicate term")));
});

test("recipes: valid recipe passes with known slugs", () => {
  const entries = [validEntry, validEntryTwo];
  assert.deepEqual(validateRecipesFile([validRecipe], new Set(entries.map((e) => e.slug))), []);
});

test("recipes: unknown word, missing placeholder and bad domain fail", () => {
  const known = new Set(["deterministic"]);
  const unknown = clone(validRecipe);
  unknown.words = ["deterministic", "nope"];
  assert.ok(validateRecipesFile([unknown], known).some((e) => e.includes("unknown entry slug")));

  const noPlaceholder = clone(validRecipe);
  noPlaceholder.template = "A".repeat(120);
  assert.ok(validateRecipesFile([noPlaceholder], known).some((e) => e.includes("placeholder")));

  const badDomain = clone(validRecipe);
  badDomain.domain = "nope";
  assert.ok(validateRecipesFile([badDomain], known).some((e) => e.includes("domain")));
});

test("dataset validates recipes against entries", () => {
  const errs = validateDataset({ entries: [validEntry], recipes: [validRecipe] });
  assert.ok(errs.some((e) => e.includes('unknown entry slug "regression-test"')));
});

test("domains.json in the repo is valid", () => {
  const domains = JSON.parse(readFileSync(join(root, "data", "domains.json"), "utf8"));
  assert.deepEqual(validateDomains(domains), []);
  assert.equal(domains.length, 7);
});

test("warnings flag a strong example that never uses the term", () => {
  const e = clone(validEntry);
  e.example.strong = "Please sort the records by created_at then id.";
  const warnings = collectWarnings([e]);
  assert.equal(warnings.length, 1);
  assert.match(warnings[0], /does not literally contain/);
});
