# Grade 6 kanji data

`grade6.json` was built from the two sources in `../README.md`
(2026-12-04). The list and order of its 191 kanji follow the 学年別漢字配当表
in the 小学校学習指導要領 (平成29年告示) 別表:
https://www.mext.go.jp/component/a_menu/education/micro_detail/__icsFiles/afieldfile/2019/09/26/1413522_001.pdf
(pages 44–45; the table is an image there, so the list was read from the
page by eye and checked to have 191 distinct kanji, none in grades 1–2).

For every kanji, the readings in the 常用漢字表 match the readings in the
割り振り表, and `later` holds exactly the readings assigned to 中学校 or
高等学校. Okurigana splits follow the 常用漢字表 examples (足並み gives な-み,
割合 gives わり as its own reading next to わ-る, 危うい gives あや-うい).

## Checked by hand

The text extracted from the 割り振り表 PDF breaks at a column boundary on
page 7, next to 危 and 机. Their readings were read from the page image:

- 危: キ and あぶ-ない are 小学校; あや-うい and あや-ぶむ are 中学校.
- 机: つくえ is 小学校; キ is 中学校.

Nothing else was uncertain: no reading had to be moved to `later` for
lack of a clear source.
