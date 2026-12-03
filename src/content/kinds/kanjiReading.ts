import { pick } from "../../rng";
import type { RoomKind } from "../types";

// Grade 1 readings, written from model knowledge and not yet checked
// against an official list. `others` are grade 1 kanji used as wrong
// answers; none of them has any of the readings in `rooms`.
const rooms: Record<string, string> = {
  か: "日火花下",
  し: "四子",
  き: "木気",
  せい: "正生青",
  しょう: "小正生",
  こう: "口校",
  ひ: "日火",
};
const others = [
  ..."一右雨円王音貝学休玉金空月犬見五左三山車手十出森人水夕石赤千川先早草足村大男竹中虫町天田土二年白八百文本名立力林六七入",
];

/** Munch every kanji with a given reading. */
export const kanjiReading: RoomKind = {
  id: "kanjiReading",
  question(_options, rng) {
    const reading = pick(rng, Object.keys(rooms));
    const kanji = rooms[reading];
    return {
      key: reading,
      rule: `Munch every kanji read 「${reading}」<br>「${reading}」と<ruby>読<rt>よ</rt></ruby>む<ruby>漢字<rt>かんじ</rt></ruby>を<ruby>全部<rt>ぜんぶ</rt></ruby><ruby>食<rt>た</rt></ruby>べよう！`,
      isCorrect: (c) => kanji.includes(c),
      explainWrong: (c) =>
        `Oops! ${c} is not read ${reading}. / ざんねん！「${c}」は「${reading}」と<ruby>読<rt>よ</rt></ruby>まないよ。`,
      correctAnswer: (r) => pick(r, [...kanji]),
      wrongAnswer: (r) => pick(r, others),
    };
  },
};
