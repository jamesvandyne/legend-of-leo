# 07: Add Volcano art and music

**What to build:** The Volcano looks and sounds like its own area.

**Blocked by:** 05

**Status:** done

Design: docs/world-design.md

- [x] Original Volcano scenery on the overworld and in its rooms
- [x] Original boss sprite
- [x] Original Volcano music that respects the Music button
- [x] Answers and the burning glow stay easy to read

## Comments

Done. Volcano rooms, its boss and its room path show a dark basalt and lava look (`body[data-area=volcano]` in `styles.css`) with ash-coloured answer squares; the burning glow uses a hotter orange there so it stands out from the ash. The boss is a new magma sprite (`sprites/volcano-boss.svg`, picked by `bossSprite`), and the rooms and boss play the new `volcanoRoom` and `volcanoBoss` tunes (picked by `trackFor`), which go through the Music button like every track. The overworld volcano now has lava flows. Each region's music, boss and colours sit in small tables keyed by region id; tests check every region has music and a boss. Not yet heard by anyone: the new tunes. The Volcano's room path has no picture of its own.
