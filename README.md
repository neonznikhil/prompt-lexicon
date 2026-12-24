# Prompt Lexicon

**The right word changes the answer.**

Prompt Lexicon is an open-source, sourced dictionary of the words, constraints, roles and techniques that make AI prompts produce better results — searchable by humans, consumable by agents.

**Live:** https://neonznikhil.github.io · **Repo:** https://github.com/neonznikhil/prompt-lexicon

[![CI](https://github.com/neonznikhil/prompt-lexicon/actions/workflows/ci.yml/badge.svg)](https://github.com/neonznikhil/prompt-lexicon/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/code-MIT-blue.svg)](LICENSE)
[![Content: CC BY 4.0](https://img.shields.io/badge/content-CC%20BY%204.0-lightgrey.svg)](https://creativecommons.org/licenses/by/4.0/)

## What it is

Vague prompts ("make the code good", "a nice picture") get generic output. One precise word — *idempotent*, *negative constraint*, *rim light*, *ease-out*, *edge cases* — changes what the model optimises for. Prompt Lexicon treats the **word** as the unit, cites where each one comes from, and shows it in a weak → strong prompt pair.

- **415 words** across **7 domains** (software deepest, then core prompting, images, website, game, 3D, animation).
- **20 prompt recipes** — task-shaped templates ready to copy.
- **Sourced**: every entry cites 1–4 real, verified sources.
- **For humans**: instant search, domain/intent filters, word pages, copy buttons.
- **For agents**: `/api/lexicon.json`, `/api/search-index.json`, per-domain JSON, `/llms.txt`, `/llms-full.txt`, and an installable `agent/SKILL.md`.

## Use it

- **Browse:** https://neonznikhil.github.io
- **Search locally:** `/explore/`
- **From an agent:** see [For agents](https://neonznikhil.github.io/agents/) and [`agent/SKILL.md`](agent/SKILL.md).
- **API:** `curl -s https://neonznikhil.github.io/api/search-index.json`

## Domains

| Domain | Words | Focus |
|---|---:|---|
| Core Prompting | 58 | Techniques, roles, formats, reasoning moves, parameters |
| Software Engineering | 136 | Planning, debugging, testing, architecture, security, performance |
| Websites & UI | 42 | Design, UX, SEO, accessibility, frontend performance |
| Game Design | 42 | Loops, feel, pacing, narrative, engine vocabulary |
| 3D Modeling | 38 | Topology, UVs, materials, lighting, rendering, pipeline |
| Animation & Motion | 39 | Principles, easing, keyframes, camera moves, motion design |
| Image Generation | 60 | Photography, lighting, composition, style, model parameters |

## Data model

Entries are plain JSON in `data/entries/`. Schema (abbreviated):

```json
{
  "slug": "idempotent",
  "term": "Idempotent",
  "aliases": ["idempotency"],
  "domain": "software",
  "type": "constraint",
  "tags": ["build", "review"],
  "summary": "One sentence definition.",
  "body": "What it means and what asking for it makes the model do.",
  "why": "Why it works, with evidence or a caveat.",
  "useWhen": ["Concrete situation."],
  "example": { "weak": "A vague prompt.", "strong": "The sharper prompt using Idempotent." },
  "sources": [{ "title": "Source", "url": "https://..." }],
  "related": ["deterministic"]
}
```

Domains, recipes and meta live in `data/domains.json`, `data/recipes.json`, `data/meta.json`.

## Develop

```bash
npm install
npm run validate   # validate data
npm test           # unit tests
npm run build      # build dist/
npm run check      # validate + test + build + check-dist
npm run dev        # not applicable (static); use npm run build && npx serve dist
```

## Contribute

One word is a great contribution. See [CONTRIBUTING.md](CONTRIBUTING.md) and the [contribution guide](https://neonznikhil.github.io/contribute/). Open an issue to suggest a word without writing JSON.

## Research

Every entry is grounded in primary sources: official model-vendor docs (OpenAI, Anthropic, Google, Microsoft), standards (W3C, IETF, Khronos), papers (arXiv, ACM), and practitioner writing. Research notes live in `research/`.

## License

- Code: [MIT](LICENSE)
- Content (`data/`, `research/`): [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)

Cite "Prompt Lexicon (neonznikhil/prompt-lexicon)" when reusing entries.
