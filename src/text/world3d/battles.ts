// The 3D World's battles, where a wild monster surprises Leo.

import { concat, text, type Bilingual } from "../index";

export const battleText = {
  // The monsters' names
  slime: { en: text`Slime`, ja: text`スライム` },
  thornling: { en: text`Thornling`, ja: text`トゲかぶ` },
  dokka: { en: text`Dokka`, ja: text`ドッカ` },
  scorpion: { en: text`Scorpion`, ja: text`サソリ` },
  cactling: { en: text`Cactling`, ja: text`ミニサボテン` },
  sandSlime: { en: text`Sand Slime`, ja: text`砂{すな}スライム` },

  // Leo's turn
  yourTurn: { en: text`What will Leo do?`, ja: text`レオはどうする？` },
  math: { en: text`Math attack`, ja: text`計算{けいさん}こうげき` },
  kanji: { en: text`Kanji attack`, ja: text`漢字{かんじ}こうげき` },
  run: { en: text`Run away`, ja: text`にげる` },
  solve: { en: text`Solve it to hit!`, ja: text`計算{けいさん}して、こうげきしよう！` },
  read: { en: text`How do you read this kanji?`, ja: text`この漢字{かんじ}の読{よ}み方{かた}は？` },

  // What happens
  appears: (name: Bilingual) => ({ en: concat(text`A wild `, name.en, text` appears!`), ja: concat(name.ja, text`があらわれた！`) }),
  right: { en: text`Right!`, ja: text`せいかい！` },
  hit: { en: text`Right! A hit!`, ja: text`せいかい！ 当{あ}たった！` },
  strong: { en: text`Right! That’s its weak spot: double hit!`, ja: text`せいかい！ 弱点{じゃくてん}に当{あ}たって、2倍{ばい}だ！` },
  missed: { en: text`Not quite! Look at the answer.`, ja: text`おしい！ 答{こた}えはこれだよ。` },
  hitsBack: (name: Bilingual) => ({ en: concat(text`The `, name.en, text` hits Leo!`), ja: concat(name.ja, text`のこうげき！`) }),
  won: (name: Bilingual, gems: number) => ({
    en: concat(text`You beat the `, name.en, text`! ${gems} gems!`),
    ja: concat(name.ja, text`をたおした！ ジェム${gems}こ！`),
  }),
  fled: { en: text`Leo got away!`, ja: text`うまくにげたよ！` },
  strength: { en: text`Strength left`, ja: text`のこりの体力{たいりょく}` },
};
