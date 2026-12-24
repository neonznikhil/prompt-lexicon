# Prompt Lexicon — Design

**Date:** 2026-12-24
**Status:** Approved by user ("you are the planner… do all this work")

## Intent

An open-source, sourced library of the words that make AI prompts produce better results — searchable by humans, consumable by agents. Hosted at `https://neonznikhil.github.io`; canonical repo `neonznikhil/prompt-lexicon`.

## Why

Vague prompts ("make the code good", "a nice picture") get generic output. One precise word — *idempotent*, *negative constraint*, *rim light*, *ease-out*, *edge cases* — changes what the model optimises for. Existing prompt libraries are unsourced lists of one-off prompt strings; Prompt Lexicon treats the *word* as the unit, cites where each word comes from, and shows it in a weak → strong prompt pair.

## Goals

- 350–450 curated entries across 7 domains, software deepest (≈40% of entries), then core prompting techniques, images, website, game, 3D, animation.
- Every entry: term, definition, why it works, when to use it, weak → strong prompt example, 1–4 real cited sources, intent tags, related words.
- Static site on GitHub Pages with instant search, domain/intent filters, word pages, recipes, AI-agent endpoints (`/api/*.json`, `/llms.txt`, `/llms-full.txt`, `SKILL.md`).
- Genuine open-source project: MIT code + CC BY 4.0 content, CONTRIBUTING, issue/PR templates, CI, auto-deploy workflow, releases, topics.
- Looks like an editorial dictionary, not an AI template: paper/ink palette, Fraunces display, strong hierarchy, per-domain ink colours, dark mode, responsive, accessible.

## Non-goals

- No backend, database, auth, accounts, ratings, payments or submissions portal (contributions via PR).
- No AI prompt execution/playground; recipes are copyable text.
- No generated images/video content; images domain is prompt vocabulary only.

## Constraints

- GitHub Pages static only; `neonznikhil.github.io` freed from Travika (done: `travika-site` archive).
- Data lives in repo JSON files (`data/entries/*.json`, `data/recipes.json`, `data/domains.json`); site builds from it.
- No invented sources; every source URL must be real and checked.
- Node 24, Astro, zero client framework (vanilla JS + Fuse.js).

## Approaches considered

1. **Word-first lexicon** (chosen) — dictionary of precision words, search-first site, JSON/llms.txt export. Durable, contributable, serves humans + agents.
2. Task-first recipe book — prompts by goal; weaker as a reference, more editorial upkeep.
3. Agent-first toolkit — API/MCP product; weakest for human browsing.

Taken: #1 with a thin Recipes layer and agent exports from day one.

## Architecture

- `data/` canonical content: `domains.json`, `entries/<file>.json`, `recipes.json`, `meta.json` (featured slugs).
- `scripts/validate-data.mjs` zero-dep validator (schema, lengths, unique slugs, related integrity, URL shape); `scripts/check-sources.mjs` link checker; `npm test` uses `node --test`.
- `src/` Astro site: static pages (`/`, `/explore/`, `/<domain>/`, `/word/<slug>/`, `/recipes/`, `/recipes/<slug>/`, `/agents/`, `/contribute/`, `404`), endpoints (`/api/lexicon.json`, `/api/<domain>.json`, `/api/recipes.json`, `/api/search-index.json`, `/llms.txt`, `/llms-full.txt`).
- `src/lib/query.mjs` pure filter/score/search-index builder shared by tests and browser.
- Client: vanilla TS/JS — Fuse.js search on explore + home command search, copy buttons, dark-mode toggle (inline script, no flash), filters synced to URL params.
- `agent/SKILL.md` installable Claude-code-style skill using the public JSON API.
- Design system in `src/styles/global.css`: CSS custom properties, Fraunces + Inter + JetBrains Mono (Fontsource), light/dark tokens, domain inks.

## Domains & intents

Domains: `core`, `software`, `website`, `game`, `3d`, `animation`, `images`.
Intents (tags): `plan`, `build`, `debug`, `test`, `review`, `refactor`, `design`, `optimize`, `secure`, `explain`, `generate`, `reason`.

## Deployment

- Build output pushed to `neonznikhil/neonznikhil.github.io` (public user-site repo) — Pages from `main` root.
- `prompt-lexicon` → GitHub Actions (`ci.yml` validate+test+build; `deploy.yml` build + push to user-site repo via deploy key secret). Local `scripts/deploy-pages.mjs` does the same manually.
- v1.0.0 release + tag.

## Success check

Live site 200 at root; all routes + API endpoints + llms.txt reachable; data validates; tests pass; CI green; repo public with docs/templates/license; search finds terms; examples copy cleanly.
