# 13: The arcade and Paddle Ball

**What to build:** An arcade in the city, with one machine to play: a paddle and ball game for one or two.

**The arcade:** a purple building with a neon sign, and a sign near the stone pointing to it. Inside: neon, a patterned carpet, a row of machines for show, and the big blue one, whose screen plays by itself.

**Paddle Ball:** first to 7. The ball speeds up with each hit, and the edge of the paddle sends it off at an angle.
- **One player:** against the computer, Easy, Normal or Hard.
- **Two players:** W and S against the arrow keys, or each dragging on their own half of a touch screen.

**Saved:** wins against the computer.

**Name:** Paddle Ball, chosen by the user. The prototype calls it Pong.

**Where to look:** `buildArcade`, `animArcade` and the `pong…` functions in the prototype.

**Blocked by:** 12

**Status:** ready-for-agent

Design: `../spec.md`

- [ ] Tests cover bounces, scoring, the end of a game, and that Easy can be beaten.
- [ ] Two people can drag at the same time on a touch screen.
- [ ] Its name isn't Pong anywhere a player can see.
- [ ] New text is in `strings.ts` in English and Japanese, and the project notes (CLAUDE.md) are up to date.
