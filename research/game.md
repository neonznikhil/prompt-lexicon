# Research: Game domain (prompt-lexicon)

Compiled for data/entries/game.json. Sources opened and verified during research; craft heuristics noted as heuristics.

## Primary sources

- MDA: A Formal Approach to Game Design and Game Research (Hunicke, LeBlanc, Zubek, 2004) - https://cdn.aaai.org/Workshops/2004/WS-04-04/WS04-04-001.pdf
- Game Feel: The Secret Ingredient - Game Developer (Steve Swink context) - https://www.gamedeveloper.com/design/game-feel-the-secret-ingredient
- Game Feel - Steve Swink (CRC Press) - https://www.taylorfrancis.com/books/mono/10.1201/9781482267334/game-feel-steve-swink
- Good Game Feel: An Empirically Grounded Framework for Juicy Design - DiGRA - https://dl.digra.org/index.php/dl/article/download/936/936
- Game Loop - Game Programming Patterns - https://gameprogrammingpatterns.com/game-loop.html
- Update Method - Game Programming Patterns - https://gameprogrammingpatterns.com/update-method.html
- Game Design Workshop (GDC 2009 handout) - https://media.gdcvault.com/gdc09/slides/Handout.pdf
- Hearts, Clubs, Diamonds, Spades: Players Who Suit MUDs - Bartle - https://mud.co.uk/richard/hcds.htm
- Behavior Trees in Unreal Engine - Epic docs - https://dev.epicgames.com/documentation/unreal-engine/behavior-trees-in-unreal-engine
- Behavior Tree Starter Kit - Game AI Pro - http://www.gameaipro.com/GameAIPro/GameAIPro_Chapter06_The_Behavior_Tree_Starter_Kit.pdf
- Overview of Mass Entity in Unreal Engine - https://dev.epicgames.com/documentation/unreal-engine/overview-of-mass-entity-in-unreal-engine?lang=en-US
- On DOTS: Entity Component System - Unity - https://blog.unity.com/technology/on-dots-entity-component-system
- Introduction to Blueprints Visual Scripting - Unreal - https://dev.epicgames.com/documentation/unreal-engine/introduction-to-blueprints-visual-scripting-in-unreal-engine?lang=en-US
- Procedural Content Generation Overview - Unreal - https://dev.epicgames.com/documentation/unreal-engine/procedural-content-generation-overview-for-unreal-engine
- Coyote Time & Input Buffering - Phaser tutorials - https://phaser.io/tutorials/game-mechanics/coyote-time-and-input-buffering
- Game Feel Explained: Juice, Coyote Time, Hit Stop and Frame Data - https://scholarsail.com/reference/game-design/design/game-feel

## Craft heuristics (honestly, not measured)

- Coyote time window commonly 4-8 frames at 60 fps; input buffer 4-6 frames. (Practitioner rule of thumb; tune per game.)
- Hit stop: 3-8 frames scaled to impact weight; keep input buffering active during the pause.
- Screen shake magnitude should scale with impact (2px light, 8-12px heavy) with fast decay and an accessibility toggle.
- Difficulty curve should introduce one new demand at a time with recovery valleys; avoid front-loading.
- Variable-ratio reward schedules sustain engagement; add pity timers to prevent droughts.
- Behaviour trees tick at ~10 Hz for non-critical AI; per-frame for animation-critical.
- Navmesh rebake on dynamic obstacle change; repath on target movement beyond a threshold.

## Entry notes

- 42 entries covering design, feel, narrative, AI and engine vocabulary.
- Excluded: 3D modeling terms, animation principles/easing/keyframe/camera shake (owned by animation domain), and generic software terms.
- "screen shake" included as game juice; "camera shake" avoided to respect animation domain ownership.
- "greybox-level" slug used for "Greybox (blockout)" to avoid collision with 3D domain's potential "blockout" entry.
- Some URLs (scholarsail.com) are practitioner references surfaced via search; verify liveness with check-sources if needed.