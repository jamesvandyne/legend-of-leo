# Kanji data

One file per school grade (`grade1.json`, …), keyed by kanji, in the order of
the 学年別漢字配当表.

```json
"生": {
  "on": ["セイ", "ショウ"],
  "kun": ["い-きる", "う-まれる", "き", "なま"],
  "later": ["き"]
}
```

- `on`: on readings in katakana, as in the 常用漢字表 (jōyō kanji table).
- `kun`: kun readings in hiragana, with `-` before the okurigana.
- `later`: readings from `on` or `kun` that are not taught in elementary
  school, as in MEXT's 音訓の小・中・高等学校段階別割り振り表. A later
  reading is never a correct answer, and a kanji that has it is never used
  as a wrong answer in that reading's room.

List **every** jōyō reading. A missing reading can turn a correct kanji into
a wrong answer. When unsure whether a reading is taught in elementary school,
put it in `later`. That is the safe choice: the kanji just sits out that room.

## Sources

- 常用漢字表 (Bunka-chō, 平成22年11月30日 内閣告示):
  https://www.bunka.go.jp/kokugo_nihongo/sisaku/joho/joho/kijun/naikaku/pdf/joyokanjihyo_20101130.pdf
  Used for `on` and `kun`. Okurigana splits follow its examples (生い立ち
  gives お-う, 舌足らず gives た-る).
- 音訓の小・中・高等学校段階別割り振り表 (MEXT, 平成29年3月):
  https://www.mext.go.jp/a_menu/shotou/new-cs/__icsFiles/afieldfile/2017/05/15/1385768.pdf
  (from https://www.mext.go.jp/a_menu/shotou/new-cs/1385768.htm).
  Used for `later`: a reading goes in `later` unless the 小学校 column
  is marked.

## Status

`grade1.json` was checked against both sources (2026-12-04). All 80 kanji
list exactly the jōyō readings, and `later` holds exactly the readings
assigned to 中学校 or 高等学校.

`grade2.json` was built from the same two sources (2026-12-04). The list
and order of its 160 kanji follow the 学年別漢字配当表 in the 小学校学習指導要領
(平成29年告示) 別表:
https://www.mext.go.jp/component/a_menu/education/micro_detail/__icsFiles/afieldfile/2019/09/26/1413522_001.pdf
(page 42). For every kanji, the readings in the 常用漢字表 match the
readings in the 割り振り表, and `later` holds exactly the readings assigned
to 中学校 or 高等学校. Okurigana splits follow the 常用漢字表 examples (明かり
gives あ-かり, 細かだ gives こま-か, 答え gives こた-え).

Grades 3–6 have no data yet.
