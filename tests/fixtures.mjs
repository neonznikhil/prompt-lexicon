/** Shared valid fixtures for tests. */

export const validEntry = {
  slug: "deterministic",
  term: "Deterministic",
  aliases: ["determinism"],
  domain: "software",
  type: "constraint",
  tags: ["build", "debug"],
  summary: "The same input produces the same output every time, with no hidden randomness or timing dependence.",
  body: "Asking for deterministic behaviour tells the model to remove clocks, random seeds, unordered iteration and anything else that could make two runs diverge. It shows up in tests, caches, replay systems and build tools.",
  why: "Determinism is a checkable property, so the model can plan around it: sort inputs, inject a seed, pin time. Vague requests for 'reliable' code give it nothing concrete to verify.",
  useWhen: [
    "A bug only reproduces sometimes and you suspect ordering or timing.",
    "You need reproducible tests, fixtures or replays.",
  ],
  example: {
    weak: "Sort these records, it sometimes gives a weird order.",
    strong: "Sort these records deterministically by created_at then id so equal timestamps never reorder between runs.",
  },
  sources: [
    { title: "Example source", url: "https://example.com/deterministic" },
  ],
  related: [],
};

export const validEntryTwo = {
  slug: "regression-test",
  term: "Regression test",
  aliases: [],
  domain: "software",
  type: "phrase",
  tags: ["test", "debug"],
  summary: "A test that pins down a bug so it can never quietly come back.",
  body: "A regression test reproduces the original failure first, then asserts the fixed behaviour. Asking for one turns a one-line fix into a durable guarantee.",
  why: "Writing the test forces a concrete reproduction, which is the same step that proves the bug was understood rather than guessed at.",
  useWhen: [
    "You just fixed a bug and want it to stay fixed.",
    "An AI-written patch needs proof that it addresses the reported case.",
  ],
  example: {
    weak: "Fix the login bug.",
    strong: "Fix the login bug and add a regression test that fails on the current code, covering an expired token.",
  },
  sources: [
    { title: "Example source", url: "https://example.com/regression" },
  ],
};

export const validRecipe = {
  slug: "debug-a-stack-trace",
  title: "Debug a stack trace",
  domain: "software",
  intent: "debug",
  description: "Turn a raw traceback into a root-cause hypothesis and a minimal fix, with the words that stop the model guessing.",
  template:
    "You are debugging a {{language}} service. Here is the stack trace:\n\n{{stack_trace}}\n\nIdentify the root cause before proposing a fix. State your confidence, list what you ruled out, and give the smallest patch that makes the failing case pass. Add a regression test.",
  words: ["deterministic", "regression-test"],
  tips: ["Paste the full trace, not the last line."],
  sources: [{ title: "Example", url: "https://example.com/debug" }],
};
