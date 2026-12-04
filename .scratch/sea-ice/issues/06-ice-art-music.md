# 06: Add Ice Mountain art and music

**What to build:** The Ice Mountain looks and sounds like its own area.

**Blocked by:** 04

**Status:** done

Design: docs/world-design.md

- [x] Original Ice Mountain look in its rooms and room path
- [x] Original boss sprite
- [x] Original Ice room and boss music that respects the Music button
- [x] Answers and ice stay easy to read

## Comments

Done. Ice Mountain rooms, boss and room path use `body[data-area=ice]` in `styles.css`: snow-white answer squares in a frosty frame, ice in a glassy blue with a sheen. The boss is `sprites/ice-boss.svg` (a frost beast with ice spikes and fangs), and the rooms and boss play the new `iceRoom` (A major bells, 112 bpm) and `iceBoss` (F# minor, 164 bpm) tunes through the Music button. Snow sparkles around the overworld's ice mountains. Seen in the browser: the room, path, overworld and boss sprite. Not yet heard by anyone: the new tunes.
