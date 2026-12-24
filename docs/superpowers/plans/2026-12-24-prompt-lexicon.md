# Prompt Lexicon Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Ship Prompt Lexicon — a sourced, searchable dictionary of prompt-engineering words across 7 domains, hosted at https://neonznikhil.github.io with JSON/llms.txt/agent access.

**Architecture:** JSON data files are the source of truth; a zero-dep validator gates quality; Astro builds static pages + JSON/llms endpoints; vanilla JS + Fuse.js gives instant search/filters; GitHub Actions validates, builds and publishes to the `neonznikhil/neonznikhil.github.io` user-site repo.

**Tech Stack:** Node 24, Astro 5, Fuse.js, Fontsource (Fraunces, Inter, JetBrains Mono), node:test, GitHub Actions, GitHub Pages.

**Spec:** `docs/superpowers/specs/2026-12-24-prompt-lexicon-design.md`

## Global Constraints

- Repo: `neonznikhil/prompt-lexicon`, public, default branch `main`. Site: `https://neonznikhil.github.io`.
- Data: `data/entries/*.json`, `data/recipes.json`, `data/domains.json`, `data/meta.json`. Domains: `core, software, website, game, 3d, animation, images`. Intents: `plan, build, debug, test, review, refactor, design, optimize, secure, explain, generate, reason`.
- Sources: ≥1 real http(s) URL per entry; no invented links. Licenses: MIT (code) + CC BY 4.0 (content).
- No client framework; no backend; static output only.

## Review Focus

- Duplicate slug across research files → build must fail loudly in validation, not silently overwrite.
- Related slugs pointing at missing entries → validation error; build never renders broken links.
- Weak/strong example where the strong prompt does not contain the term or an alias → highlight degrades gracefully; test alias matching.
- Search with no matches / special characters → explicit empty state, no JS crash.
- Deep links on GitHub Pages for `/word/<slug>/`, `/recipes/<slug>/`, `/3d/` → trailing-slash directory URLs must resolve (Astro `trailingSlash: always`, `build.format: directory`).

---

### Task 1: Repo scaffold + data contract (validator + tests)

**Files:** `package.json`, `.gitignore`, `data/domains.json`, `scripts/validate-data.mjs`, `tests/validate-data.test.mjs`, `tests/fixtures/`

- [ ] Write failing tests for `validateEntry`, `validateFile`, `validateAll` (valid fixture passes; missing source, bad URL, dup slug, unknown related, too-long summary fail).
- [ ] Implement `scripts/validate-data.mjs` (exported functions + CLI `node scripts/validate-data.mjs [--file path]`).
- [ ] Run `node --test tests/` → pass. Commit.

### Task 2: Parallel research (8 subagents) → `data/entries/*.json`

**Files:** `data/entries/{core,software-a,software-b,website,game,3d,animation,images}.json`

- [ ] Dispatch subagents with schema, coverage lists, sourcing rules, per-file validation command.
- [ ] Each writes JSON file + validates with `--file`; reports count.
- [ ] Integrate: run full validation, fix dup slugs/unknown related/dead links (`scripts/check-sources.mjs`), dedupe overlapping entries. Target 350–450 entries.

### Task 3: Recipes + meta

**Files:** `data/recipes.json`, `data/meta.json`

- [ ] 14–18 recipes (software-heavy) referencing real entry slugs; sources optional; validate.
- [ ] Meta: featured slugs, site title/description.

### Task 4: Astro scaffold + design system

**Files:** `astro.config.mjs`, `package.json`, `src/styles/global.css`, `src/layouts/Base.astro`, `src/components/*` (Header, Footer, Logo, CopyButton, EntryCard, WordChip)

- [ ] Install astro, @astrojs/sitemap, fuse.js, fontsource packages.
- [ ] Tokens: paper/ink light + dark, domain inks, type scale (Fraunces/Inter/JetBrains Mono), spacing, radii; reduced-motion.
- [ ] Base layout: meta/OG, theme toggle (no-flash inline), header nav, footer, skip link.
- [ ] `npm run build` succeeds. Commit.

### Task 5: Pages — home, explore, domain, word

**Files:** `src/pages/index.astro`, `explore.astro`, `[domain]/index.astro`, `word/[slug].astro`, `src/lib/query.mjs`, `src/scripts/*.ts`, `tests/query.test.mjs`

- [ ] Home: hero + live search, stats, domain grid, word-of-day specimen, recipes teaser, agents strip, contribute CTA.
- [ ] Explore: SSR list + filters (domain, intent) + Fuse search synced to URL; empty state.
- [ ] Domain pages: intro, A–Z jump, entry cards.
- [ ] Word page: full entry, weak→strong with highlighted term + copy, sources, related, prev/next.
- [ ] Tests for query logic; build passes.

### Task 6: Recipes, agents, contribute, 404 pages

**Files:** `src/pages/recipes/*`, `agents.astro`, `contribute.astro`, `404.astro`, `public/robots.txt`, `public/favicon.svg`

- [ ] Recipes index + detail (copy template, words used).
- [ ] Agents page: endpoints, curl examples, llms.txt, SKILL.md install.
- [ ] Contribute page: schema walk-through + PR steps. 404 with search.

### Task 7: Agent outputs

**Files:** `src/pages/api/lexicon.json.ts`, `[domain].json.ts`, `recipes.json.ts`, `search-index.json.ts`, `llms.txt.ts`, `llms-full.txt.ts`, `agent/SKILL.md`

- [ ] Build emits all endpoints; `node scripts/check-dist.mjs` asserts URLs/files exist.
- [ ] SKILL.md documents search + fetch usage.

### Task 8: Repo docs + community files

**Files:** `README.md`, `CONTRIBUTING.md`, `CODE_OF_CONDUCT.md`, `LICENSE`, `LICENSE-CONTENT`, `.github/ISSUE_TEMPLATE/*`, `pull_request_template.md`, `workflows/ci.yml`, `workflows/deploy.yml`

- [ ] CI: validate, test, build on push/PR. Deploy: build + push to user-site repo via deploy key.
- [ ] README with live link, badges, features, data model, API, contributing, sources/credits, license.

### Task 9: Publish + verify

- [ ] Create `neonznikhil/prompt-lexicon` + `neonznikhil/neonznikhil.github.io` (public), push, enable Pages.
- [ ] Deploy site (local script first, then deploy-key workflow via `workflow_dispatch`).
- [ ] Verify live: root, domains, word, recipes, api, llms.txt, llms-full.txt, sitemap, 404; run link check; CI green; release v1.0.0 + topics/description.
