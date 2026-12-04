# 06: Add burning answers

**What to build:** In Volcano rooms and its boss, one square at a time glows and then swaps its answer with another.

**Blocked by:** 05

**Status:** done

Design: docs/world-design.md

- [x] One uneaten square, right or wrong, glows for about 4s and then swaps with another uneaten square
- [x] This happens about every 8s and does no damage
- [x] The player's square is never picked to burn or to swap with, even if they move there during the glow
- [x] Timings are tuning values
- [x] Forest rooms and free play are unaffected
- [x] Rules are unit tested with time and randomness passed in

## Comments

Done. The rules are in `src/game` (`burnStep`, with `burningTwist` = every 8000ms, glow 4000ms in `config.ts`); the 8s runs from one glow's start to the next. A glow starts only when there is another square to swap with, goes out when Leo steps on it (so his square never swaps), and is cleared when the room ends or a boss wave refills the board. Decided with the user: the twist is data on the region (`"twist": "burning"`, applied by `withTwist`), and Volcano rooms start with the hint "Hot! A glowing answer will jump to another square." The glowing square is drawn orange and pulses (no pulse with reduced motion). No sound for it yet (ticket 07). Not playtested: whether 8s/4s feel right, and whether kids notice the swap.
