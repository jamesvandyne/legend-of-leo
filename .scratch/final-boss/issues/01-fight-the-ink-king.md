# 01: Open The Last Place and fight the Ink King

**What to build:** Beating all four region bosses opens The Last Place, which goes straight into a fight with the Ink King.

**Fight:** the boss board and rules, always 8 sword hits, waves alternating kanji and math, no twist yet (ticket 02). Hearts are the usual count for four beaten bosses (7); beating him adds none.

**Getting around:** there is no room path. Quit and the lose panel's Map button lead to the world, as does Next after a win. The Last Place remembers its asked questions as its own world.

**Saving:** a win saves cleared, stars and best time like any boss, and the place shows as cleared and can be replayed. Existing saves with four bosses beaten see it open.

**Art:** add the sprite from the spec's sketch, with an outline that shows on the floor. Until ticket 06, use an existing look and the boss music.

**Where to look:** `placeStatus` in `src/world` always locks the `final` place. `Route` in `src/app/flow.ts` and `main.ts` assume every boss belongs to a region (names, `regionText`, `bossSprite`, `bossHpFor`).

**Blocked by:** None

**Status:** done

Design: `../spec.md`

- [x] The place stays locked until all four region bosses are beaten, and the win that completes them says it opened and pulses it on the map. Tests cover the unlock, existing saves included.
- [x] Entering it starts an 8-hit boss fight with the Ink King's sprite and a boss bubble naming him.
- [x] Quit, Map and Next all lead to the world. A win saves cleared, stars and best time, and gives no extra heart or lantern piece.
- [x] New text is in `strings.ts` in English and Japanese (墨の王, すみのおう).
- [x] The project notes (CLAUDE.md) describe the fight.

## Comments

**2026-12-05, Claude:** Built. `finalBoss` in `src/world` (id `final-boss`, 8 hits, kanji/math waves) and a `final` route in `flow.ts`; `placeStatus` opens the final place once every region boss is in the cleared list. `bossWave` now takes the boss (`region.boss` or `finalBoss`), and the boss-beaten message is passed to `messageFor` as `bossDefeated` instead of a region's text. The lose panel's back button is labelled World (not Map), since there is no map, and the win panel has Next (to the world) and Play again only. The world map shows the Ink King's ★ out of 3. Sprite: `src/view/sprites/final-boss.svg`, the spec sketch with a pale `#d8d4f0` outline. Checked in the browser with a save of four beaten bosses: the place opens, the fight shows 7 hearts, 8 boss hearts and the intro bubble, and Quit goes to the world. A full win was not played through.
