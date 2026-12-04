# 04: Add lantern pieces

**What to build:** Each of the four bosses gives one lantern piece, shown on the overworld.

**Blocked by:** 02

**Status:** done

Design: docs/world-design.md

- [x] Beating a boss awards its piece once, with a bilingual message
- [x] The overworld shows which pieces are collected
- [x] A saved game that already beat the forest boss has that piece
- [x] The final area stays locked

## Comments

Done. Decided with the user: pieces are worked out from beaten bosses (`lanternPieces`, `lanternCount`, `pieceGained` in `src/world`), not saved, one per boss place in overworld order. The overworld shows an SVG lantern whose panes light up, with "Lantern pieces: 1 of 4"; screen readers hear which places' pieces are found. Not yet seen in the browser: the piece message after an actual boss win. Open question: a first boss win now shows the boss, heart and piece messages on one line, which may be a lot for kids to read.
