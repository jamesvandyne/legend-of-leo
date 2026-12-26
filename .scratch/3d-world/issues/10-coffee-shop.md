# 10: The coffee shop

**What to build:** A coffee shop in town, with Leo's mum and dad at a table outside.

**Outside:** tables, umbrellas, and Mum and Dad having coffee. When Leo comes near they turn, wave and say something, a different line each time.

**Inside:** a barista, a steaming espresso machine, and a glass case of cookies and biscotti. Eating one gives back a heart, with a short wait before the next.

Leo's parents are called Mum and Dad. See the spec.

**Where to look:** `makePerson`, `updateNPCs`, `buildCafe` and `eatCookie` in the prototype.

**Blocked by:** 07

**Status:** done

Design: `../spec.md`

- [x] Speech bubbles stay on screen and above the person speaking.
- [x] Tests cover the cookie, at full hearts too.
- [ ] New text is in `strings.ts` in English and Japanese, and the project notes (CLAUDE.md) are up to date.

## Comments

**2026-12-26, Claude:** Built.

- Mum and Dad sit at the first table outside, with five lines each. When Leo comes near they look round at him, lean his way, wave and speak. Their table is a little west of the prototype's, so nobody sits in the doorway.
- Two bubbles that would touch go side by side. Where the screen is too narrow for that, they take turns, a line each. This works for anyone standing together (`view/bubbles.ts`).
- Two of the prototype's lines were changed: one about Sophie, who isn't here yet, and one about gems, which don't exist yet. One about the slide became one about the park.
- A cookie or a biscotti gives up to a whole heart, with 2.5s before the next. At full hearts he can still eat one. The hint goes away during the wait.
- The shop's counter is a little longer than the prototype's, whose glass case hung over the end.
- Checked: looked at next to the prototype, on a wide screen and at phone size; went in by the door with real keys, ate one with hearts missing, and came out by Mum and Dad.
- Not checked: a real iPad. Not playtested.
- The last box is left open for whoever updates CLAUDE.md. The text is in `src/text/world3d/town.ts`, in both languages.

For the project notes:
- Player: Leo's Mum and Dad have coffee outside the Coffee Shop in Maple Town, wave, and talk to him. Inside, a cookie or a biscotti gives back a heart, with a short wait between them.
- Code: `rules/snack.ts` has the cookie. A `PersonLook` can also have an apron, a collar, shoes, eyes, lips and cheeks.
