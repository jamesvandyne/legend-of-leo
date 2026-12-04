# The Legend of Leo: project notes

## Decisions
- Audience: kids aged 8-10. Runs in a web browser.
- Zelda-inspired 16-bit adventure feel, using only original art and names (no Nintendo characters or assets).
- Content: math (multiples, sums; later differences, times tables) and Japanese kanji **readings**.
- Kanji are grouped and selectable by school grade (kyoiku kanji: 80/160/200/202/193/191). Several grades can be selected.
- A reading room accepts readings taught up to the highest selected grade. Distractors must never also be correct.
- Instructions are shown in English and Japanese together. Japanese uses simple kanji with furigana; harder words stay in kana. Answer squares have no furigana.
- Classic chasing monster; 3 hearts, plus a heart container for each boss beaten (up to 7). Hearts are worked out from the cleared bosses, not saved, and apply in every room including free play. Current monster speed (1.6s per step) was playtested as good.
- Sword power: 3 correct munches in a row fills a gauge; contact with the monster then auto-swings, knocks it to a far corner and stuns it for 3s. A wrong munch empties the gauge.
- The game opens on a title page (Start, Space or Enter) that leads to the overworld.
- Overworld: a picture of the world and the hub of the game, with the grade picker and Free play. Places: The Forest (森), The Volcano (火山), The Sea (海), The Ice Mountain (氷の山) and a locked final area, The Last Place (さいごの場所). Picking a region opens its room path, which has a World button back. Under the picture, a lantern lights one pane for each boss beaten (Forest, Volcano, Sea, Ice). Pieces are worked out from the cleared bosses, not saved.
- Progress: world map. Each region has 3 rooms (kanji, math, kanji) that unlock in order, then a boss that opens only once all 3 are cleared. The Forest is open from the start; the Volcano opens once the forest boss is beaten (players are told so). Sea and Ice are coming soon. Cleared rooms stay playable. Free play (endless Kanji/Math rooms) is on the overworld and does not affect progress.
- Boss: 3 HP, and each sword hit takes 1 (still knocked away and stunned). Clearing the board does not win a boss room; a new question wave appears, alternating kanji and math. Same speed and hearts as normal rooms. Not playtested yet.
- Sound: chiptune effects and original looping music (map, room, boss) synthesized with Web Audio, no sound files. Sound and Music each have an on/off button, saved apart from progress. Not playtested yet (volume, whether the music gets tiring).
- Volcano twist: in its rooms and boss, about every 8s one uneaten square glows for about 4s, then swaps answers with another uneaten square. Leo's square is never picked; stepping on the glow puts it out. No damage. Rooms start with a hint. Not playtested yet.
- Kanji data lists every jōyō reading of each kanji. Readings not taught in elementary school (per MEXT's 割り振り表) are marked `later`: they are never correct, and a kanji with one never appears as a distractor for it. When unsure, mark a reading `later`.

## State
A Vite + TypeScript project; `npm run build` makes one self-contained `dist/index.html`. See `docs/architecture-plan.md` for the design.
- `src/game`: pure room rules (`createRoom`, `step`, boss HP, board refill). No DOM; time and randomness are passed in.
- `src/content`: room kinds (kanji readings, multiples, sums) behind `generateRoom`, which enforces the distractor rule. Kanji data is `src/content/kanji/gradeN.json`, picked up automatically, with verification notes in `notes/gradeN.md`.
- `src/text`: every bilingual string in `strings.ts`, with furigana markup like `読{よ}む`.
- `src/sound`: `cuesFor` turns game events into effect names (pure, like `messageFor`); `music.ts` holds the tunes as note strings; `synth.ts` plays both, starting audio on the first key or tap.
- `src/view`, `src/input`: drawing (room, region map, overworld picture, grade picker, SVG sprites with a boss per region, a look per region via `data-area`) and keyboard input.
- `src/world`: regions (`regions/*.json`, picked up automatically), the overworld's places (`overworld.json`), unlock rules, and saved progress in localStorage (versioned). Place names and region messages are in `src/text/strings.ts`.
- `src/app`: the single game clock and grade selection; `src/main.ts` wires it all together.
- Grades 1 and 2 are verified against the official tables. Grades 3–6 are being added in separate sessions, one branch per grade.
- `npm test` runs the Vitest suite in `tests/`.

## Next
- Merge grades 3–6 data as each is ready
- Playtest the boss and the map with kids (boss HP, wave length, speed)
- Pixel art
- Playtest the sound with kids (volume, music on by default?)
- More math kinds: differences, times tables
- Playtest the Volcano (look, music, twist) with kids
- Playtest the burning answers (8s / 4s)
- Sea and Ice after a playtest

## Git / PRs

- Do not add the "Generated with Claude Code" footer to PR bodies.
- Commit subjects are in the imperative mood ("Add photo map", not "Added").
- One thing per commit, and each commit is atomic. Never mix refactoring with functional changes in the same commit.
- Clean up mistakes by rewriting history (fixup/amend/rebase) rather than adding "fix typo" commits.

## Agent skills

### Issue tracker

Local markdown files under `.scratch/<feature>/`. See `docs/agents/issue-tracker.md`.

### Triage labels

The five default labels. See `docs/agents/triage-labels.md`.

### Domain docs

Single-context layout. See `docs/agents/domain.md`.
