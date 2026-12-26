# 20: Random battles

**What to build:** While Leo walks around, he is pulled into random battles, as in an old RPG, and wins them with math or kanji.

**Status:** done

Design: `../spec.md`

- [x] Tests cover when battles start and don't, winning, a wrong answer, losing, running, and the kanji questions of every grade.
- [x] Answers work with a tap, a click and the keys 1 to 4.
- [x] New text is in English and Japanese, and the project notes (CLAUDE.md) are up to date.
- [ ] Children have played it.

## Comments

**2026-12-27, Claude:** Built. The user asked for battles "like the old Pokémon games or Final Fantasy" with math or kanji. The rest was chosen while building and is open to change:

- The monsters that walk about stay, and battles come as well as them.
- A wrong answer costs half a heart, a right one nothing. There is no countdown, and running away always works.
- Each monster is weak to math or kanji, so there is a reason to use both.
- Not built: levels, items and battles in towns. Gems still buy nothing.
- Checked in the browser at desktop size, 375×812 and 667×375. Not checked: a real iPad, a screen reader, and how it sounds.
