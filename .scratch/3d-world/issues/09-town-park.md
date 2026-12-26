# 09: The town park

**What to build:** A playground where Leo and Sophie ride everything together.

| | Leo | Sophie |
|---|---|---|
| Slide | climbs and slides down | goes after him |
| Swings | one swing | the one beside it |
| Seesaw | one end | the other |
| Merry-go-round | rides | rides too |

E gets on and off. There is also a sandbox and a ball for fetch. No tree may hide a ride from the camera.

**Where to look:** `buildPlayground`, `updateRide` and `updatePup` in the prototype.

**Blocked by:** 05, 07

**Status:** done

Design: `../spec.md`

- [x] Tests cover getting on and off each ride, and that he always lands somewhere he can walk from.
- [x] Sophie reaches her seat from wherever she is.
- [x] With reduced motion, the camera doesn't sway with the rides.
- [x] New text is in `strings.ts` in English and Japanese, and the project notes (CLAUDE.md) are up to date.

## Comments

**2026-12-26, Claude:** Built.

- **Rides** are in `rules/rides.ts`, with their places and sizes in `rules/places/playground.ts`. Where a ride is depends only on how long someone has been on it, so the drawing (`view/playground.ts`) and the seats agree. Speeds and timings are the prototype's.
- **Getting off:** grab, jump, swing or the stick, back to where he got on. The stick he walked up with doesn't count until it is let go (in the prototype it threw him off after 0.4s). The slide can't be left half way.
- **Sophie** walks to her seat, however far. She goes down the slide 0.4s or more after Leo, and finishes it even if he has gone on to something else. A ride comes before the ball: she puts it down, or goes after it later.
- **The ball and a ride close together:** grab does the nearer one, and the hint says which. This holds for every station, such as Leo's bed.
- **Changed from the prototype:** Leo sits on the seats, chute and disc, where he floated above some. He and Sophie lean with the swings (she leaned the other way). He sits down at the top of the slide, because his head went through the roof. Sophie gets off beside him, not on top of him.
- **Reduced motion:** the camera stays where he got on, except on the slide, where it goes along. Empty rides stand still.
- **Also fixed:** Leo leans forward when he swims, as he did before sleeping was added.
- **Checked:** tests for each ride (on, off with every press, from all round each station), Sophie from all over the park, the ball thrown all over the park, and the ball with rides. In Chromium, pictures of every ride in use with Sophie, at 760 and at 375 pixels wide with touch buttons, and the swings, merry-go-round and slide with reduced motion: no tree or house hides a ride. The merry-go-round and the ball with real keys.
- **Not checked:** a real iPad, the sounds by ear, and what the user's son thinks. While Leo climbs the ladder he is partly behind the slide's posts and roof, and shows gold there. The tree south of the fountain hides Leo when he is right behind it, as in the prototype, but no ride is there.
- The last box is left open for whoever updates CLAUDE.md. The text is in `src/text/world3d/town.ts`, in both languages.

For the project notes:

- 3D World: Maple Town's park has a slide, swings, a seesaw, a merry-go-round, a sandbox and a red ball. Grab gets Leo on and off, and Sophie rides too: after him on the slide, and beside or across from him on the others.
- `rules/rides.ts` has the rides and where everyone sits. `view/poses.ts` says how Leo holds himself while something has hold of him: a new ride adds a line to `poseOf`. A `seat` for Sophie can have `by`, where she gets on and off.
