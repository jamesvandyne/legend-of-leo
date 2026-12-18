# Word Bakery words

One file per school grade (`grade1.json`, …): a list of words, each made of
two kanji.

```json
{ "word": "花火", "reading": ["はな", "び"], "en": "fireworks" }
```

- `word`: two different kanji and no kana.
- `reading`: one part per kanji, in hiragana, so furigana sits over the right one.
- `en`: the meaning in English, as a noun ("a volcano", "fireworks"). The order says it with "please!".

## Rules

`tests/content/words.test.ts` checks every word:

- A word is in the file of the **higher** grade of its two kanji.
- Each part is a **taught** reading of its kanji (not `later` in the kanji
  data), or a kun reading without its okurigana (見 as み in 花見).
- These sound changes are allowed: voicing at the start of the second part
  (ひ → び, はな → ばな), the p-sound at the start of the second part
  (はつ → ぱつ), and small っ at the end of the first (がく → がっ).
- Every tray has only one right answer: no other pair of buns, in either
  order, can be read as the order by any reading, `later` ones included.

Words read as a whole (今日 きょう, 大人 おとな) are left out, as are words an
8–10 year old is unlikely to know. 山村, 左右 and 赤字 were left out of grade 1
as too hard for the age.

## Sources

- **JMdict** (the Electronic Dictionary Research and Development Group's
  Japanese–English dictionary), through jisho.org's search, on 2026-12-19:
  every grade 1 word's reading matches its JMdict entry, and its meaning
  follows the entry's English. Three were changed to fit it better: 青虫
  (a green caterpillar, JMdict "cabbageworm"), 花見 (looking at cherry
  blossoms) and 竹林 (a bamboo grove). Several words have other readings in
  JMdict (竹林 たけばやし, 早口 はやぐち, 大雨 たいう, 夕日 せきじつ, 水田 みずた);
  the game asks for the common one listed here.

Add a word only after looking it up, and note here where.
