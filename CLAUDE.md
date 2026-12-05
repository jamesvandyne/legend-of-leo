# The Legend of Leo: project notes

## Decisions
- Audience: kids aged 8-10. Runs in a web browser.
- Zelda-inspired 16-bit adventure feel, using only original art and names (no Nintendo characters or assets).
- Leo is a little boy with shaggy dark-brown hair and a fringe, ears that stick out, light skin, round eyes and a simple smile. He wears an original adventurer outfit (blue hooded cloak, rust tunic, belt and pouch, boots, round shield) with a sword. Not green and no pointed cap, so it never looks like Link.
- Content: math and Japanese kanji **readings**.
- Math follows the highest selected grade, by Japan's course of study: grade 1 has sums (making 6–15) and subtraction (a single digit taken from up to 18, answers 1–9); grade 2 adds multiples of 2–9 and bigger subtraction (answers 10–20, up to 49−29); grade 3 and up add division within the times tables (`24÷6`, no remainders). Each math room picks one kind at random. Not playtested yet.
- Kanji are grouped and selectable by school grade (kyoiku kanji: 80/160/200/202/193/191). Several grades can be selected.
- A reading room accepts readings taught up to the highest selected grade. Distractors must never also be correct.
- Instructions are shown in English and Japanese together. Japanese uses simple kanji with furigana; harder words stay in kana. Answer squares have no furigana.
- Classic chasing monster; 3 hearts, plus a heart container for each boss beaten (up to 7). Hearts are worked out from the cleared bosses, not saved, and apply in every room including free play. Current monster speed (1.6s per step) was playtested as good.
- Board: regular rooms (map rooms and free play) are 5×4 with 6 correct squares. Boss rooms are 6×5 with 8, wave refills included. The board keeps the same width either way, so regular squares are bigger. Leo starts top-left and the monster bottom-right on both. Not playtested yet.
- Tap-walking goes around the monster: never through its square, and past the squares next to it unless the detour costs too much (2 extra steps each). It re-plans every step, waits when the monster sits on the target, and walks straight when the sword is charged or the monster is stunned. Keyboard moves are not changed, and the monster can still step onto Leo. Not playtested yet.
- Sword power: 3 correct munches in a row fills a gauge; contact with the monster then auto-swings, knocks it to a far corner and stuns it for 3s. A wrong munch empties the gauge.
- End of a room: winning opens a "Room clear!" panel (Leo cheering) with Next room focused, then Map and Play again; losing opens an "Oh no!" panel with Try again focused, then Map. Free play has Next room/Try again and World. Both panels (free play too) list the room's answers under each question asked (a boss gets one table per wave): ○ right, × wrong, with what each really is (a kanji's first 4 taught readings, a sum's result, a multiple's place in the times table), and after a loss the right answers left on the board. The list scrolls so the buttons stay in view. Not playtested yet. Panels ignore input for 1s so a mashed Space can't press a button. Next goes to the next room, the boss after the last room, and the world map after the boss, where newly opened places and the new lantern pane pulse.
- Clock: every room shows a clock counting up in whole seconds (`1:23`). It starts on Leo's first move or munch, so reading the question is free, and stops when the room is won or lost. It never counts down.
- Stars: ★ cleared (a continued Ink King fight earns none), ★★ no wrong munches, ★★★ no wrong munches and never caught (bosses too, across every wave). The win panel fills the stars in one at a time with chimes and shows the time, with "New best!" and a sound when the shown time beats the room's best (a tie doesn't). Each map room and boss saves its most stars and best time (whole seconds, one per room whatever the grades); a replay never lowers them. The room bar shows the best time, the room path the stars, and the world map each region's total. Free play has no stars or best times. No reward for every star yet. Not playtested yet.
- Room screen: a Quit button leads to the region map, or the world from free play. In free play only, a Pause button sits beside Quit: it stops the game clock (monster, walking, timer) and covers the board with a focused Resume button, so Space or Enter resumes. Map rooms and bosses have no pause, to keep best times fair. The buttons share the top row with the sound icons. The game title shows only on the title page. Hearts, sword gauge, answers left (or the boss's hearts) and the clock sit in a row of chips; a heart or answer lost bumps its chip. What just happened shows in a speech bubble by Leo (below him in the board's top half, above him in the bottom half), green for a win, red for a mistake, gold for a boss hit; it fades after 3s for something to read (a wrong answer explained, being caught, hints and news) and 2s for a room clear or boss hit, and taps go through it. A correct munch, a charged sword and a swing that hits no boss have no message: their sounds, the gauge and the animation say it. There is no New room button. Space or tapping Leo's own square munches; a big Munch button under the board shows only on touch screens. Boss bubbles are one short line each (no region hint in a boss room). Not playtested yet.
- The game opens on a title page (Start, Space or Enter) that leads to the overworld.
- Overworld: a picture of the world and the hub of the game, with the grade picker and Free play. Places: The Forest (森), The Volcano (火山), The Sea (海), The Ice Mountain (氷の山) and the final area, The Last Place (さいごの場所), which opens last. Picking a region opens its room path, which has a World button back. Under the picture, a lantern lights one pane for each boss beaten (Forest, Volcano, Sea, Ice). Pieces are worked out from the cleared bosses, not saved.
- Progress: world map. Each region has 5 rooms (kanji, math, kanji, math, kanji) that unlock in order, then a boss that opens only once all 5 are cleared. Rooms 4 and 5 were added later: in an older save they open in order after room 3, and a boss already beaten stays beaten. The Forest is open from the start; the Volcano, the Sea and the Ice Mountain all open once the forest boss is beaten, and can be played in any order (one message names every place a boss win opened). Cleared rooms stay playable. Free play (endless Kanji/Math rooms) is on the overworld, where its Kanji or Math button picks the subject before play; it does not affect progress.
- Boss: the first boss fought takes 4 sword hits, and each boss beaten adds one for the rest (4, 5, 6, 7, whatever the order), worked out from the cleared bosses. Each hit still knocks it away and stuns it. After each hit that leaves it standing, and whenever the board runs out of correct answers, a new question wave appears, alternating kanji and math. Clearing the board does not win a boss room. Same speed and hearts as normal rooms. Hits and waves after each hit came from the user's playtest; the new counts are not playtested yet.
- Final boss: The Last Place opens once all four region bosses are beaten (older saves too), and the win that completes them names it and pulses it on the map. It is the Ink King (墨の王, すみのおう) alone, no room path: a boss fight of always 8 hits, waves alternating kanji and math, his own sprite (ink blob with a pale outline) and intro bubble. The fight has four phases of 2 hits: forest (no twist), volcano (burning answers), sea (deep water), ice (ice patches), one twist at a time, and his outline and glow take the phase's colour (green, orange, teal, pale blue). A phase changes with the new question after hits 2, 4 and 6: the old twist ends completely (no glow, wading or walk left), the new one is placed for the boss board away from Leo and the monster (ice keeps every square reachable from Leo), burning waits its usual 8s, and the bubble adds the twist's hint. Losing or quitting keeps the furthest phase reached until the page is closed (not saved): Try again and entering from the world start at that phase's first hit, with its twist, the earlier hits done, full hearts, an empty sword and a fresh clock, and the intro adds the twist's hint. A continued run can win and marks him beaten, but saves no stars or time and its panel shows neither. A win starts the next fight at the forest phase. During his fight only, a small four-pane lantern sits among the room's chips: dark at the start of a full run, it lights a pane in the phase's colour with a chime after hits 2, 4, 6 and 8, and a continued run starts with the finished phases lit. On a phone it shares the boss's row, so it adds no height. The world map's lantern is unchanged. Not playtested yet (does the chime clash with the victory fanfare on the last hit?). The Last Place is an ink-stained library: on the world map a columned library splashed with ink, and in the fight parchment answer squares with ink spots (twist squares keep their own look) in a bookshelf frame on a dark purple page. His music is one original E-minor theme played a different way for each phase (bouncy for forest, rumbling for volcano, rolling for sea, cold bells for ice), switching at the phase change. Not playtested yet (look, music). Quit and the lose panel's World button go to the world, as does Next after a win. A win saves cleared, stars and best time like any boss and shows ★ out of 3 on the world map; it gives no heart or lantern piece. Each win saves the grades selected for it, and the world map shows a small lit lantern under each of those grade buttons. Its questions are remembered as their own world. Not playtested yet. Phases, retry from a phase and the ending are planned in `.scratch/final-boss/`.
- Questions: each world (a region, or free play) asks every question it can before repeating one, remembered until the page is closed (not saved). Math has 19 questions at grade 1, 29 at grade 2 and 37 from grade 3, so a long boss fight will start over.
- Sound: chiptune effects and original looping music (map, room, boss) synthesized with Web Audio, no sound files. Sound and Music each have a small icon toggle in the top-right corner, crossed out when off, saved apart from progress. Not playtested yet (volume, whether the music gets tiring).
- Volcano twist: in its rooms and boss, about every 8s one uneaten square glows for about 4s, then swaps answers with another uneaten square. Leo's square is never picked; stepping on the glow puts it out. No damage. Rooms start with a hint. Not playtested yet.
- Sea twist: 5 random squares per regular room, 8 in the boss room (never the start squares), are deep water. A step out of one waits until 360ms after Leo stepped in (twice a tap-walk step); a key pressed meanwhile is taken when the wading ends. The monster is not slowed. Not playtested yet.
- Ice twist: 4 random squares per regular room, 6 in the boss room, are ice. Leo can stand on ice and munch; a step **off** ice slides him one square further (never chained), stopping at the edge or at the monster (contact, so a charged sword swings). A slip ends a tap-walk. Ice is placed so every square stays reachable. The monster does not slide. Confirmed with the user over sliding onto ice, which would make answers on ice unmunchable. Not playtested yet.
- Kanji data lists every jōyō reading of each kanji. Readings not taught in elementary school (per MEXT's 割り振り表) are marked `later`: they are never correct, and a kanji with one never appears as a distractor for it. When unsure, mark a reading `later`.

## State
A Vite + TypeScript project; `npm run build` makes one self-contained `dist/index.html`. See `docs/architecture-plan.md` for the design.
- `src/game`: pure room rules (`createRoom`, `step`, boss HP, board refill). No DOM; time and randomness are passed in.
- `src/content`: room kinds (kanji readings; multiples, sums, subtraction, division, picked by grade in `kinds/math.ts`) behind `generateRoom`, which enforces the distractor rule. Kanji data is `src/content/kanji/gradeN.json`, picked up automatically, with verification notes in `notes/gradeN.md`.
- `src/text`: every bilingual string in `strings.ts`, with furigana markup like `読{よ}む`.
- `src/sound`: `cuesFor` turns game events into effect names (pure, like `messageFor`); `music.ts` holds the tunes as note strings; `synth.ts` plays both, starting audio on the first key or tap.
- `src/view`, `src/input`: drawing (room, region map, overworld picture, grade picker, SVG sprites with a boss per region, a look per region via `data-area`) and keyboard input.
- `src/world`: regions (`regions/*.json`, picked up automatically), the overworld's places (`overworld.json`), unlock rules, and saved progress in localStorage (versioned: version 2 added each room's stars and best time, version 3 the grades the Ink King was beaten with). Place names and region messages are in `src/text/strings.ts`.
- `src/app`: the single game clock, grade selection, and where play goes when a room ends (`flow.ts`); `src/main.ts` wires it all together.
- All six grades have kanji data, each checked against the official tables (see `notes/gradeN.md`).
- `npm test` runs the Vitest suite in `tests/`.
- Icons: `public/favicon.svg` (Leo's head) and `public/apple-touch-icon.png` (180px, for an iPad home screen), rendered from `icons/app-icon.svg` with `sips -s format png icons/app-icon.svg --out public/apple-touch-icon.png`. Both embed `player.svg`, so redo them if Leo changes. `base: "./"` keeps their paths working under GitHub Pages.
- Old iPads (iOS 12, Safari 12) are supported: the build targets `safari12` to lower syntax, `src/polyfills.ts` adds the newer built-ins used (`Array.prototype.at`, `replaceChildren`, `Object.fromEntries`), sound also starts on `touchend` (no pointer events), and styles.css has a `@supports not (aspect-ratio:1)` block for `aspect-ratio` and flex `gap`. Not tested on a real iOS 12 device yet.
- Hosting: GitHub Pages at https://jamesvandyne.github.io/legend-of-leo/, published by `.github/workflows/deploy.yml` on every push to main (tests must pass).

## Next
- Playtest the boss and the map with kids (boss HP, wave length, speed)
- Pixel art
- Playtest the sound with kids (volume, music on by default?)
- Playtest the math by grade with kids (are two-digit subtraction squares too slow to work out mid-chase?)
- Harder math for grades 4–6 (squares fit about 5 characters on a phone boss board)
- Playtest the Volcano (look, music, twist) with kids
- Playtest the burning answers (8s / 4s)
- Playtest the Sea and Ice (look, music, deep water 360ms, sliding off ice)
- Playtest the small board with kids (chase feel at 1.6s, how full the board feels with 6 correct)
- Playtest the end-of-room panels, the clock and the stars with kids (is ★★★ on a boss too hard? does the clock stress anyone?)
- Finish the Ink King (phases, retry, lantern, ending, art and music: `.scratch/final-boss/`), then playtest him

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
