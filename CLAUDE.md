# Kanji Muncher: project notes

## Decisions
- Audience: kids aged 8-10. Runs in a web browser.
- Zelda-inspired 16-bit adventure feel, using only original art and names (no Nintendo characters or assets).
- Content: math (multiples, sums; later differences, times tables) and Japanese kanji **readings**.
- Kanji are grouped and selectable by school grade (kyoiku kanji: 80/160/200/202/193/191). Several grades can be selected.
- A reading room accepts readings taught up to the highest selected grade. Distractors must never also be correct.
- Instructions are shown in English and Japanese together. Japanese uses simple kanji with furigana; harder words stay in kana. Answer squares have no furigana.
- Classic chasing monster; 3 hearts. Current monster speed (1.6s per step) was playtested as good.
- Sword power: 3 correct munches in a row fills a gauge; contact with the monster then auto-swings, knocks it to a far corner and stuns it for 3s. A wrong munch empties the gauge.
- Progress: world map. First target is one forest region with 3 rooms and a boss (swing hits could damage the boss).

## State
`index.html` is a single-file prototype with grade 1 kanji rooms and math rooms.

## Next
- Map, third room, boss, saved progress
- Move question data into separate data files (note: fetch() of local files needs a local server)
- Grade selection and grades 2-6 data
- Pixel art, sound, playtesting with kids
- Check kanji readings against an official list (current ones were written from model knowledge)

## Git / PRs

- Do not add the "Generated with Claude Code" footer to PR bodies.
- Commit subjects are in the imperative mood ("Add photo map", not "Added").
- One thing per commit, and each commit is atomic. Never mix refactoring with functional changes in the same commit.
- Clean up mistakes by rewriting history (fixup/amend/rebase) rather than adding "fix typo" commits.
