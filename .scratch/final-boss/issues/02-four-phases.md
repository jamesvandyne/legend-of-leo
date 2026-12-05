# 02: Four phases

**What to build:** Split the Ink King's fight into four phases of 2 hits, each with its own twist and tint.

| Phase | Hits | Twist | Boss tint |
|---|---|---|---|
| Forest | 1–2 | none | green |
| Volcano | 3–4 | burning answers | orange |
| Sea | 5–6 | deep water | teal |
| Ice | 7–8 | ice patches | pale blue |

**Changing phase:** it happens with the new question after the 2nd, 4th and 6th hits. The old twist ends completely (no glow, wading or ice left over) and the new one starts. Burning waits its usual interval before the first glow. Water and ice use the boss room counts, never under Leo or the monster, and every square stays reachable from where Leo stands. The twist's hint is said at the change. Question waves keep alternating across phases.

**Where to look:** a room's twist is fixed in its `GameConfig` when it is created (`withTwist`), and `refillBoard` keeps the config. Changing it mid-fight is new, and belongs in the pure rules with time and randomness passed in. If this needs a refactor, commit it separately first.

**Blocked by:** 01

**Status:** done

Design: `../spec.md`

- [x] Tests cover each phase change, leftover twist state, placement around Leo and the monster, and reachability on ice.
- [x] Each phase has its twist and boss tint, and the squares redraw at the change.
- [x] A change of phase says the new twist's hint.
- [x] Region bosses and rooms behave as before.

## Comments

**2026-12-05, Claude:** Built. Refactor first, in its own commit: `twistRules` in `src/world` places a twist around any squares, and `withTwist` uses it. Then: `changeTwist(state, twist, now)` in `src/game` swaps a room's twist and clears `glow`, `wadeUntil` and `walkTarget`, with `nextBurnAt` set to `now + everyMs` (or `Infinity`). `finalPhases` (the four regions, so each phase takes its region's twist and hint) and `finalPhase(hpLeft)` in `src/world`, and `phaseTwist` places a phase's twist away from Leo and the monster, ice reachable from Leo. `main.ts` checks for a new phase after each new wave, and the bubble says the hit plus the hint, as news (3s) instead of the 2s sword bubble. The tint is a `data-phase` attribute on the body: CSS colours the sprite's `.rim` outline and adds a drop-shadow glow. Checked in the browser by forcing hits with a temporary debug hook: each phase got the right twist, tint and hint, the counts were 8 water and 6 ice, nothing was placed under Leo or the monster, the win panel was correct, and Play again went back to the forest phase.
