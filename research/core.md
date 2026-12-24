# Research: Core domain (prompt-lexicon)

## Scope
Core prompt-engineering techniques, instruction words, roles, formats, reasoning
moves, and key parameters. 58 entries in `data/entries/core.json`.

## Primary sources consulted
- OpenAI, "Prompt engineering" guide — https://platform.openai.com/docs/guides/prompt-engineering
- OpenAI, "Structured Outputs" — https://platform.openai.com/docs/guides/structured-outputs
- Anthropic, "Prompting best practices" — https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/claude-prompting-best-practices
- Anthropic, "Prompt engineering overview" — https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/overview
- Anthropic, "Effective context engineering for AI agents" — https://www.anthropic.com/research/effective-context-engineering-for-ai-agents
- Wei et al., "Chain-of-Thought Prompting Elicits Reasoning in Large Language Models" (2022) — https://arxiv.org/abs/2201.11903
- Kojima et al., "Large Language Models are Zero-Shot Reasoners" (2022) — https://arxiv.org/abs/2205.11916
- Wang et al., "Self-Consistency Improves Chain of Thought Reasoning" (2022) — https://arxiv.org/abs/2203.11171
- Yao et al., "Tree of Thoughts" (2023) — https://arxiv.org/abs/2305.10601
- Yao et al., "ReAct" (2022) — https://arxiv.org/abs/2210.03629
- Shinn et al., "Reflexion" (2023) — https://arxiv.org/abs/2303.11366
- Madaan et al., "Self-Refine" (2023) — https://arxiv.org/abs/2303.17651
- Dhuliawala et al., "Chain-of-Verification" (2023) — https://arxiv.org/abs/2309.11495
- Adams et al., "From Sparse to Dense: Chain of Density" (2023) — https://arxiv.org/abs/2309.04269
- Ning et al., "Skeleton-of-Thought" (2023) — https://arxiv.org/abs/2307.15337
- Zhou et al., "Least-to-Most Prompting" (2022) — https://arxiv.org/abs/2205.10625
- Wang et al., "Plan-and-Solve Prompting" (2023) — https://arxiv.org/abs/2305.04091
- Press et al., "Measuring and Narrowing the Compositionality Gap" (self-ask) (2022) — https://arxiv.org/abs/2210.03350
- Zheng et al., "Take a Step Back" (2023) — https://arxiv.org/abs/2310.06117
- Liu et al., "Generated Knowledge Prompting" (2021) — https://arxiv.org/abs/2110.08387
- Xu et al., "Re-Reading Improves Reasoning" (2023) — https://arxiv.org/abs/2309.06275

## Caveats
- Emotion prompting (mixed evidence) was dropped from the final set to stay within the
  45-58 entry cap; its mixed-evidence note is folded into the general caveat style.
  Actually dropped entries: one-shot-prompting, confidence-rating, plan-before-answering,
  scratchpad, interview-me, emotion-prompting.
- Reasoning models already think internally; explicit chain-of-thought prompts can be
  redundant or harmful (reasoning-model-cot-caveat). Shorter prompts often win now.
- Role/expert prompting effects are stylistic and task-dependent; not a substitute for
  verification.
- Self-consistency and tree-of-thoughts add cost and are task-specific.
- Assistant prefill is no longer supported on Claude 4.6+ last assistant turn.
- Prompt injection defenses remain partial; an unsolved area.

## Entry list (58)
role-prompting, persona, expert-prompting, act-as, few-shot-prompting,
zero-shot-prompting, chain-of-thought, zero-shot-cot, self-consistency,
tree-of-thoughts, react, reflexion, self-refine, self-critique,
chain-of-verification, chain-of-density, skeleton-of-thought,
least-to-most-prompting, task-decomposition, prompt-chaining, meta-prompting,
generated-knowledge, re-reading, plan-and-solve, self-ask, step-back-prompting,
system-prompt, xml-tags, delimiters, markdown-structure, output-schema,
format-constraint, assistant-prefill, stop-sequence, prompt-template,
temperature, top-p, seed, negative-constraint, positive-instruction,
explicit-constraint, length-constraint, audience, tone, rubric, step-by-step,
ask-clarifying-questions, citations-grounding, quote-then-answer, abstention,
hallucination-guard, guardrails, prompt-injection, context-engineering,
reasoning-effort, extended-thinking, reasoning-model-cot-caveat,
output-only-no-preamble