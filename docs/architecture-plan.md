# The Legend of Leo: modular architecture plan

## Why change

`index.html` packs five jobs into roughly 80 lines of tightly coupled script:

| Concern | Where it lives today | Problem |
|---|---|---|
| Question content | `rooms`, `others`, `mathRoom()`, `kanjiRoom()` | Generators write straight into the DOM (`$('rule').innerHTML`) and set globals (`isGood`, `wrong`, `last`). Kanji data is hard-coded, and the rule that distractors are never correct depends on a hand-kept `others` list. |
| Game rules | `munch`, `caught`, `hurt`, `move`, sword streak, stun | Mixed with rendering. They read `Date.now()` and `Math.random()` directly, so they cannot be tested. |
| Time | Three separate timers: the monster `setInterval` (1.6s), the tap-walk `setInterval` (180ms) and the swing `setTimeout` | Pause and order are hard to reason about. A boss or a second monster would add more timers. |
| Rendering | `draw()`, SVG strings, HUD markup | Built as one string. It has special cases, such as not redrawing during a swing. |
| Text | Inline English + Japanese with hand-written `<ruby>` | It is repeated everywhere, and adding a string means writing ruby HTML by hand. |

Everything on the roadmap (map, boss, saved progress, grades 2–6, pixel art, sound) touches several of these at once. The aim is to give each concern a **deep module**: a small, stable interface over a lot of hidden detail. Then a new feature means adding data or one implementation, not editing everywhere.

## Build and tooling

- **Vite + TypeScript**, with **`vite-plugin-singlefile`** so `npm run build` makes one self-contained `dist/index.html` (JS, CSS, JSON data and SVG sprites all inlined). It still opens from `file://` and can be emailed or put on a USB stick.
- The `npm run dev` server also fixes the `fetch()`-of-local-files problem in CLAUDE.md, because data is `import`ed and bundled rather than fetched.
- **Vitest** tests the pure modules (game rules, content generators, data checks). There is no DOM testing at first.
- Types matter here mostly for the content data and the `RoomKind` contract, which are the parts other people (and future you) will extend most.

## Module map

```
src/
  main.ts                 # wires everything together; the only file that knows all modules
  app/
    scenes.ts             # Title → WorldMap → Room → Result; one scene active at a time
    clock.ts              # single fixed-step loop; pauses when the tab is hidden
  game/                   # PURE: no DOM, no Date.now, no Math.random
    index.ts              # createRoom(), step(state, action|tick, now, rng) → { state, events }
    board.ts              # 6×5 geometry: neighbors, distance, corners, farthestCorner
    monster.ts            # MonsterBrain interface + chaser implementation (boss later)
    sword.ts              # streak gauge, swing, stun
    config.ts             # tuning: monster 1600ms/step (playtested), stun 3000, invuln 2000, streak 3
  content/
    index.ts              # generateRoom(kindId, options, rng) → RoomContent
    kinds/
      kanjiReading.ts
      multiples.ts
      sums.ts             # later: differences.ts, timesTables.ts
    kanji/
      data/grade1.json …  # one file per grade, keyed by kanji
      readings.ts         # builds reading → kanji index for a set of grades
  text/
    bilingual.ts          # Bilingual type + render with furigana markup
    strings.ts            # every UI/instruction string, with parameters
  view/
    roomView.ts           # renders RoomState into the grid + HUD; plays event animations
    sprites/*.svg         # imported as strings now; pixel art later without touching game/
    styles.css
  input/
    controls.ts           # keyboard + taps → Action
  world/
    regions/forest.json   # region: room list, room kinds and options, boss room
    progress.ts           # localStorage save/load with schema version
  audio/                  # later: plays sounds in reaction to game events
tests/
scripts/
  check-kanji-data.ts     # schema + "distractors never correct" check across all grades
```

## The key interfaces

### 1. `content`: what a room asks

```ts
interface RoomContent {
  rule: Bilingual;                    // "Munch every kanji read 「か」"
  cells: string[];                    // 30 answer squares, no furigana
  isCorrect(cell: string): boolean;
  explainWrong(cell: string): Bilingual;
  goodCount: number;
}

interface RoomKind<O> {
  id: string;                         // "kanjiReading", "multiples", ...
  generate(options: O, rng: Rng, avoid?: string): RoomContent;
}
```

`generateRoom` hides everything about how a question is chosen. Its single invariant is enforced in **one** place: every distractor is checked with `isCorrect` and replaced if it would also be correct. This replaces the hand-kept `others` list. Adding times tables means adding one file to `kinds/` and registering it.

**Kanji data** changes from reading → kanji to **kanji → readings**, so each entry can be checked against the official lists line by line:

```json
{ "日": { "grade": 1, "readings": [
  { "kana": "にち", "kind": "on",  "grade": 1 },
  { "kana": "ひ",   "kind": "kun", "grade": 1 },
  { "kana": "か",   "kind": "kun", "grade": 1 } ] } }
```

`readings.ts` builds the reading → kanji index for the chosen grades, keeping a reading only if it is taught at or below the highest selected grade. This is the CLAUDE.md rule, now in code rather than in data. Reading grades should come from MEXT's 音訓の小・中・高等学校段階別割り振り表, not just the kanji's grade, since some readings of a grade-1 kanji are taught later. `scripts/check-kanji-data.ts` runs in CI and catches duplicates, unknown kana and readings that make a distractor correct.

### 2. `game`: the rules, as a pure state machine

```ts
type Action = { type: "move"; dir: Dir } | { type: "walkTo"; cell: number }
            | { type: "munch" } | { type: "tick" };
type GameEvent = "munchGood" | "munchBad" | "hurt" | "swing" | "monsterStunned"
               | "swordReady" | "roomClear" | "gameOver" | …;

createRoom(content: RoomContent, config): RoomState
step(state, action, now: number, rng: Rng): { state: RoomState; events: GameEvent[] }
```

This is the deepest module. It owns the player, the tap-to-walk target (which moves into state, so the 180ms walk timer goes away), the monster, hearts, invulnerability, the sword gauge, swing and stun, and win and loss. It knows nothing about the DOM, and it takes time and randomness as arguments, so every rule in CLAUDE.md becomes a unit test ("3 correct munches fill the gauge", "a wrong munch empties it", "a swing knocks the monster to the farthest corner and stuns it for 3s").

`MonsterBrain { nextCell(state, rng): number }` is the extension point for the boss. The forest boss is a different brain plus HP, and swing events lower its HP rather than stunning it.

### 3. `view` + `input`: thin edges

- `roomView.render(state)` draws the grid and HUD from state alone. `roomView.play(events)` runs animations and messages. The swing special case in today's `draw()` becomes an event animation.
- `controls` turns keys and taps into `Action`s and does nothing else.
- Sound (later) is another event listener, so `game/` does not change.

### 4. `text`: bilingual strings in one place

```ts
type Bilingual = { en: string; ja: string };   // ja uses light markup: 漢字{かんじ}を食{た}べよう
t("rule.kanjiReading", { reading: "か" }) → Bilingual
renderBilingual(b) → HTML with <ruby>
```

All strings live in `strings.ts`, so the "simple kanji + furigana, hard words in kana" rule can be reviewed in one file. Answer squares never go through `renderBilingual`, so they never get furigana.

### 5. `app` + `world`: progress around rooms

- `clock.ts` is the only timer. Each frame it sends `tick` actions into `step()`, and it pauses when `document.hidden` is true.
- `scenes.ts` switches between Title (grade picker), WorldMap, Room and Result.
- `world/regions/*.json` (one file per region, picked up automatically) describe regions as data: `{ rooms: [{ id, kind, options }], boss: {...} }`. With this, a region's rules need no code; only its text goes in `text/strings.ts`.
- `progress.ts` exposes `load()`, `save()` and `markCleared(region, room)` over versioned localStorage, so later save formats can be migrated.

## Dependency rule

```
main → app → (world, view, input, audio) → game → content → text
```

Arrows point one way only. `game` and `content` never import from `view`, `app` or the browser. This keeps the core testable, and makes a later reskin or a different front end (such as canvas pixel art) a change to the edges only.

## Migration, in steps that each leave the game playable

1. **Scaffold.** Add Vite, TypeScript, Vitest and singlefile. Move the current script into `src/main.ts` and the CSS into `styles.css` unchanged. Check that `dist/index.html` plays exactly like today, then update the README run instructions.
2. **Board + game core.** Extract `board.ts`, then `game/index.ts` with `step()`, the injected clock and RNG, and the single loop in `clock.ts`. Port each CLAUDE.md rule into a test.
3. **Content.** Add the `RoomKind` registry, the three current kinds, grade-1 JSON keyed by kanji, the reading index and the distractor invariant, plus `check-kanji-data`.
4. **Text.** Add the `Bilingual` type, furigana markup and `strings.ts`, then move every string.
5. **View + input split.** Put sprites in files and make rendering read state only.
6. **Features on the new base**, each touching few modules:
   - Grade selection: Title scene + `content` options
   - Grades 2–6: JSON files + data check
   - Map, third room, saved progress: `world/` + `scenes` + `progress`
   - Boss: new `MonsterBrain` + HP in `game`
   - Pixel art and sound: `view/sprites`, `audio/`

Steps 1–5 are refactors with no change in behavior. After step 2, play the game at the same monster speed (1.6s) to confirm it still feels the same.
