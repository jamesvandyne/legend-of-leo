# 03: The Kanji Book

**What to build:** Fill the dojo page with the Kanji Book: grade tabs, a grid of each grade's kanji with their marks, and a card for each kanji.

**Tabs:** one for each grade with kanji data (1–6). The book opens on the highest grade selected in the grade picker. The tabs don't change the grade picker.

**Grid:** every kanji of the grade, in the order of `src/content/kanji/gradeN.json`, each with its mark from ticket 02:
- **Unseen:** faint.
- **Seen:** plain.
- **Learning:** partly filled.
- **Mastered:** gold.
- **Mastered and rusty:** gold with a rusty tint.

The marks mustn't rely on colour alone (use a symbol or fill too), and each square has an aria-label naming the kanji and its level. The top of the tab shows "12 / 80 mastered".

**Card:** tapping a kanji opens a card with the big kanji, its taught readings in hiragana and its ✓ right and ✗ wrong counts. An unseen kanji's card says "not met yet". Readings by grade stay deferred. The card closes with a button, Escape or tapping outside, and focus goes back to the kanji.

**Where to look:** `taughtReadings` in `src/content/kanji` (readings marked `later` are never shown). If on'yomi are stored in katakana, convert them for the card. `readingsText` in `src/content/kinds/kanjiReading.ts` shows how readings are already joined. The grade list is in `src/app/grades.ts`, and the grid of 200 kanji must still be usable on a phone.

**Blocked by:** 01, 02

**Status:** wontfix

Design: `../spec.md`

- [ ] Six tabs, opening on the highest selected grade, with the mastered count for each.
- [ ] Each kanji shows its level, readable without colour and by screen reader.
- [ ] The card shows the kanji, its taught readings in hiragana and its counts, or "not met yet". It works by keyboard and touch.
- [ ] It fits a phone screen and the old-iPad styles.
- [ ] New text is in `strings.ts` in English and Japanese.
- [ ] The project notes (CLAUDE.md) describe the book.

## Comments

**2026-12-12, user:** Keep the published Kanji Book (merged to `origin/main` on 2026-12-08) instead. The dojo opens that one. The version built to this ticket is on the local branch `village-own-book`.
