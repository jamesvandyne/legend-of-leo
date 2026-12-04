# 03: Add Sea art and music

**What to build:** The Sea looks and sounds like its own area.

**Blocked by:** 01

**Status:** done

Design: docs/world-design.md

- [x] Original Sea look in its rooms and room path
- [x] Original boss sprite
- [x] Original Sea room and boss music that respects the Music button
- [x] Answers and deep water stay easy to read

## Comments

Done. Sea rooms, boss and room path use `body[data-area=sea]` in `styles.css`: sand-coloured answer squares on a dark rolling-water frame, deep water in dark blue with white answers. The boss is `sprites/sea-boss.svg` (a teal creature with coral horns and bubbles), and the rooms and boss play the new `seaRoom` (G major, 120 bpm) and `seaBoss` (B minor, 160 bpm) tunes through the Music button. The overworld sea has a whirlpool. Seen in the browser: the room, path, overworld and boss sprite. Not yet heard by anyone: the new tunes.
