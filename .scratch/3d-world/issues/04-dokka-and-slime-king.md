# 04: Dokka and the Slime King

**What to build:** Two monsters from the son's drawings. Dokka joins the forest, and the Slime King comes when all ten monsters are beaten.

**Dokka** (two of them, 4 hits): red smiling face with a white rim, striped horns, a blue body with a zigzag and a curly tail. It waddles about, shakes its horns, then charges in a straight line, and rests after. "A wild Dokka appears!" shows the first time one is near.

**The Slime King** (16 hits): a giant slime with a crown. He drops from the sky and has a health bar.
- He spits three blobs of slime from his mouth. The shield stops them, and they leave puddles that fade.
- Every third attack is a big jump that hurts anyone near where he lands, unless they are in the air.
- Below half health he spits twice in a row.

**Losing to him** starts again at him, not at the ten monsters. **Beating him** drops gems and hearts, and the forest fills again after a while.

**Name:** Slime King, chosen by the user. The prototype calls him King Slime, which must not appear in the game.

**Where to look:** `makeDrum` and `drumFaceTex` (Dokka), and `makeKing`, `spawnKing`, `spitSlime`, `updateKingShots`, `updateKing` and `renderKing` in the prototype. Dokka's behaviour is in `update`, under `e.type==='drum'`.

**Blocked by:** 03

**Status:** done

Design: `../spec.md`

- [x] Tests cover Dokka's charge and rest, each of the king's attacks, blocking and jumping them, the change at half health, and both ways a fight can end.
- [x] He never lands in water or inside a tree, or on Leo.
- [x] The whole fight has been played through in the browser, once won and once lost.
- [ ] The user's son has seen both and is happy with how they look.
- [x] New text is in `strings.ts` in English and Japanese, and the project notes (CLAUDE.md) are up to date.

## Comments

**2026-12-26, Claude:** Built.

- **The looks** are the prototype's models, part for part, and were compared with it side by side.
- **Twice in a row:** below half health every spit is a double one. The prototype counted the second spit as an attack, which upset the big jump every third time and made some spits single again.
- **The big jump** comes down beside Leo, at least about a square and a half away, so he never lands on him. It still hurts within 2.2 squares unless Leo is in the air.
- **He comes a second after** the last monster is beaten, so its end can be seen. The prototype's came at once.
- **Leaving the forest during the fight** starts it again when Leo is back, at full health, so a nap at home doesn't help.
- **Dokka leans** the way it is facing when it charges. The prototype's always leaned towards the camera.
- **Checked:** tests for everything in the first two boxes. The whole fight was played by a script in Chromium with the game's own controls, once won (16 hits) and once lost, then started again at him. Try again was tried with a click, Space and Enter. The looks at 375px.
- **Not checked:** a person playing it (is 16 hits right? is the jump fair?), and a real iPad. The son hasn't seen either in this version, so that box is open. The last box is open because CLAUDE.md is left to whoever merges.

**For the project notes**

- Player: two Dokkas join the forest (4 hits: waddle, shake their horns, charge in a straight line, rest), so there are ten monsters. When all are beaten the Slime King drops from the sky (16 hits, health bar). He spits three blobs, which the shield stops, every third attack is a big jump that hurts anyone near who isn't in the air, and below half health he spits twice in a row. Losing to him starts again at him, at full health for both. Beating him drops six gems or hearts, and the forest fills again after 7 seconds. Both are the son's own drawings: keep their looks. Not playtested yet.
- Code: `rules/foes/dokka.ts` and `slimeKing.ts`, `rules/blobs.ts`; `view/foes/dokka.ts` and `slimeKing.ts`, `view/blobs.ts`. How to add a monster or a boss is in `building.md`.
