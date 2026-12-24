# Contributing to Prompt Lexicon

Thanks for helping grow the lexicon. One good word is a great contribution.

## Add a word

1. Fork and clone the repo.
2. Pick a domain file in `data/entries/` (core, software-*, website, game, 3d, animation, images).
3. Add an object matching the schema in `data/entries/*.json`. See `CONTRIBUTING` details and `data/entries` for examples.
4. Validate and test:
   ```bash
   npm run validate
   npm test
   npm run build
   ```
5. Open a pull request using the template.

## Rules

- Every entry needs at least one **real, verified** source URL. Open it and confirm it supports the claim.
- The `example.strong` must literally contain the term or an alias.
- Slugs and terms must be unique within the file. Cross-file duplicates are rejected.
- `related` slugs must exist in the same file.
- Write like a practitioner: crisp, concrete, no hype words ("unlock", "supercharge"), no emojis.
- Be honest about evidence: note mixed or contested results in `why`.

## Add a recipe

Recipes live in `data/recipes.json`. Each recipe references entry slugs in its `words` array (they must exist). Templates use `{{placeholder}}` syntax.

## Suggest a word without writing JSON

Open an issue using the "Suggest a word" template. Maintainers or other contributors can turn it into a PR.

## Code changes

The site is a zero-dependency static build (`scripts/build.mjs`). Keep it that way unless there is a strong reason. Run `npm run check` before opening a PR.

## Code of conduct

By participating you agree to the [Code of Conduct](CODE_OF_CONDUCT.md).
