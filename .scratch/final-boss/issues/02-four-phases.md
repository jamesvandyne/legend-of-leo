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

**Status:** ready-for-agent

Design: `../spec.md`

- [ ] Tests cover each phase change, leftover twist state, placement around Leo and the monster, and reachability on ice.
- [ ] Each phase has its twist and boss tint, and the squares redraw at the change.
- [ ] A change of phase says the new twist's hint.
- [ ] Region bosses and rooms behave as before.
