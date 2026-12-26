# The Kanji Workshop's kanji

Each `gradeN.json` lists the kanji of a grade that can be built at the Kanji
Workshop, split into the parts a child can see. Files are picked up
automatically.

```json
"休": { "layout": "side", "parts": ["亻", "木"], "reading": "やすむ", "en": "to rest" }
```

- `layout` is where the parts sit: `side` (left, right), `stack` (top,
  bottom), `tri` (top, bottom left, bottom right), `box` (around, inside) or `gate`
  (門 around, inside lower down).
- `parts` are in writing order, one for each gap.
- `reading` is a reading taught in elementary school, with okurigana written
  out.
- Where another kanji in the game's data has a taught reading the same as
  `reading`, the entry also has `word`, a word with the kanji as a blank
  (学□), and `wordReading` (がっこう).

`tests/content/parts.test.ts` checks all of this, and that every bench has
only one way to build its kanji.

The split is about shape, not a kanji's history, and the game never says a
split is where a kanji came from.

## Sources

- **cjkvi-ids** (<https://github.com/cjkvi/cjkvi-ids>, `ids.txt`, based on
  the CHISE IDS database), looked up on 2026-12-19. Every split in grades 1
  and 2 matches its Japanese form: ⿰ is `side`, ⿱ is `stack`, ⿴ is `box`,
  and 森 is ⿱木林, which is `tri`. 糸 is used for the thread part of 絵 and 細,
  as in Japanese, rather than the Chinese 糹.
- **cjkvi-ids**, the same way, on 2026-12-19, for grade 3's 38 kanji: every
  split matches. 品 is ⿱口吅, so it is `tri` (口 above 口 口). They were
  picked from the grade's two-part kanji whose parts a child can see, mostly
  kanji they know or common shapes (氵 扌 艹 竹 彳); kanji with parts such as
  艮 or 㐬 were left out.
- **cjkvi-ids**, the same way, on 2026-12-19, for grades 4 (37 kanji), 5
  (37) and 6 (35): every split matches. Kanji with odd parts (士 as 十 over
  一) or with no taught reading (阪, 茨) were left out. Four kanji use another
  taught reading than the first one tried, because that one is marked
  `later`: 好 このむ, 試 こころみる, 牧 ぼく and 技 ぎ. 河 is read か (河口) so
  it isn't confused with 川.
- **cjkvi-ids**, the same way, on 2026-12-19, for more kanji in grades 1 (3),
  2 (20) and 3 (15): every split matches. Grade 1 has few left with parts a
  child can see; 空 is ⿱穴工, 四 is ⿴囗儿 (`box`) and 正 is ⿱一止. 間, 聞
  and 問 are ⿵ (門 over a part), which is `gate`. 紙 uses 糸, as in Japanese.
  酒 and the kanji with odd parts (学, 先, 青, 元, 里 as one part) were left
  out. The new example words (地図, 会社, 理科, 生活, 手紙, 野原, 日本語, 太平洋,
  他人, 神さま, 野球, 問題, 相談, 手帳, 意見, 感想) are common words and were not
  looked up.
- **JMdict** (through jisho.org), on 2026-12-19, for the example words of
  grades 4 to 6 that are dictionary words: all 49 are there with their
  readings. 胃袋 is written 胃ぶくろ, since 袋 isn't taught in elementary
  school. Phrases such as 薬が□く were not looked up.
