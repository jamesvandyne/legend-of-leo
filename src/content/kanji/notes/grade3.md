# Grade 3 kanji data

`grade3.json` was built from the two sources in `../README.md` (2026-12-04):
the 常用漢字表 for `on` and `kun`, and the 音訓の小・中・高等学校段階別割り振り表
for `later`. The list and order of its 200 kanji follow the 学年別漢字配当表 in
the 小学校学習指導要領 (平成29年告示) 別表, checked by eye against page 43 of
https://www.mext.go.jp/component/a_menu/education/micro_detail/__icsFiles/afieldfile/2019/09/26/1413522_001.pdf
None of the 200 is in grade 1 or 2.

For every kanji, the readings in the 常用漢字表 match the readings in the
割り振り表, and `later` holds exactly the readings assigned to 中学校 or
高等学校. Readings were taken from text extracted from both PDFs; where the
extraction was unreliable, the page image was read instead:

- 岸 and 起 sit at a column break on page 7 of the 割り振り表, where the text
  extraction lost their readings. The page image marks all of them for
  小学校: 岸 ガン, きし; 起 キ, おきる, おこる, おこす.

Okurigana splits follow the 常用漢字表 examples:

- 苦 にが-る, from 苦り切る.
- 守 も-り, from お守り. The table also gives 子守, written without
  okurigana; the split follows the first example, as for 祭 まつ-り.

Nothing was uncertain enough to move into `later` on the safe side.
