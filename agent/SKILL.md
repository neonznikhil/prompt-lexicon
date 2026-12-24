---
name: prompt-lexicon
description: Look up precision words for prompt engineering from the Prompt Lexicon before answering prompting questions. Use when the user asks how to improve a prompt, which word to use, or wants examples of strong prompts for software, websites, games, 3D, animation or images.
---

# Prompt Lexicon skill

Prompt Lexicon (https://neonznikhil.github.io) is an open-source, sourced dictionary of the words that make AI prompts better. Use it to find the exact term, see why it works, and copy a strong example.

## When to use

- The user asks "how do I make this prompt better", "what word should I use", "give me a stronger prompt".
- You are about to write or review a prompt and want a precise constraint, role, format or technique.
- The user names a domain (software, website, game, 3D, animation, image) and wants vocabulary for it.

## How to query

1. Fetch the lean search index:
   `https://neonznikhil.github.io/api/search-index.json`
2. Score entries by the user's keywords (term, aliases, tags, summary). Prefer exact term matches.
3. Fetch full detail for the best 1-5 matches:
   `https://neonznikhil.github.io/api/lexicon.json` (all) or `https://neonznikhil.github.io/api/<domain>.json`.
4. Read the entry: `summary`, `why`, `useWhen`, `example.weak` vs `example.strong`, and `sources`.
5. Cite the term and link the word page: `https://neonznikhil.github.io/word/<slug>/`. Cite at least one source.

## Output guidance

- Recommend 1-3 words, not a dump. Explain in one sentence why each word changes the output.
- Show the rewritten prompt using the word, adapted to the user's task.
- When evidence is mixed (e.g. emotion prompts, "take a deep breath"), say so.
- Link the entry page and a source so the user can verify.

## Domains

core, software, website, game, 3d, animation, images. Recipes: https://neonznikhil.github.io/api/recipes.json (task-shaped prompt templates).

## LLM-friendly index

https://neonznikhil.github.io/llms.txt  (index)
https://neonznikhil.github.io/llms-full.txt  (all entries as compact text)
