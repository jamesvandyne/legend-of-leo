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

## Status

`grade1.json` was written from model knowledge. It has **not** yet been
checked against the official tables.
