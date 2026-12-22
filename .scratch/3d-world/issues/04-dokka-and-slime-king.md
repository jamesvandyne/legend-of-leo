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

**Status:** ready-for-agent

Design: `../spec.md`

- [ ] Tests cover Dokka's charge and rest, each of the king's attacks, blocking and jumping them, the change at half health, and both ways a fight can end.
- [ ] He never lands in water or inside a tree, or on Leo.
- [ ] The whole fight has been played through in the browser, once won and once lost.
- [ ] The user's son has seen both and is happy with how they look.
- [ ] New text is in `strings.ts` in English and Japanese, and the project notes (CLAUDE.md) are up to date.
