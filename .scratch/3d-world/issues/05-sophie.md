# 05: Sophie comes along

**What to build:** Leo's grey schnoodle follows him everywhere.

She walks behind him, wags her tail, jumps when he does, swims after him and barks when a monster is near. She can't be hurt and never gets in his way. If she gets stuck, she catches up by herself.

She should look more schnauzer than poodle: grey, with a pale beard and eyebrows.

Fetch and the rides come in tickets 07 and 09, so leave room for her to be told where to go.

**Where to look:** The `/* Sophie */` section, `updatePup` and `renderPup` in the prototype.

**Blocked by:** 01

**Status:** done

Design: `../spec.md`

- [x] Tests cover following, stopping near him, swimming, and catching up when stuck.
- [x] She never blocks Leo or a monster.
- [x] She follows him to a new place, and starts beside him.
- [x] New text is in `strings.ts` in English and Japanese, and the project notes (CLAUDE.md) are up to date.

## Comments

**2026-12-26, Claude:** Built.

- **Rules** are in `src/world3d/rules/sophie.ts`, and her model and movement in `view/sophie.ts`. Shapes, colours, speeds and timings are the prototype's. Each part of her that moves is one mesh (`view/merge.ts`), 12 in all.
- **Telling her what to do:** `tellSophie(world, task)` with `goTo`, `nap`, `seat`, or null to follow Leo again. `sophie.there` says when she has got there. Read it before telling her again, because a new `goTo` clears it.
- **Finding her way** is new. The prototype's Sophie ran straight at things and hopped; here she goes round them (`rules/route.ts`). If there is no way, she pops up beside Leo, or beside where she was sent, with a puff.
- **Barking at monsters** asks `nearestFoe` in `rules/foes.ts`, which finds nobody until the monsters are merged in.
- **No new text** was needed.
- **Checked:** tests for following, stopping, jumping, swimming, catching up, going round things, monsters (passed in by the test), and each kind of task, with `goTo` tried to squares all over the forest. In Chromium, beside the prototype: standing, walking, jumping, swimming, napping, catching up with a puff, and going out of Leo's room with him.
- **Not checked:** barking at a real monster, sitting on a real ride, a real iPad, and what the user's son thinks of her here.

For the project notes:

- 3D World: Sophie, Leo's grey schnoodle, follows him everywhere. She wags her tail, jumps when he does, swims, and barks when a monster is near. Nothing hurts her, nobody bumps into her, and if she is too far away or stuck she pops up beside him.
- `src/world3d/rules/sophie.ts` has what she does, and `tellSophie` gives her something else to do than follow. `rules/route.ts` finds a way round things, for anyone.
