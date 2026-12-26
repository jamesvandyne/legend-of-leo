// The 3D World's monsters.

import { concat, text, type Bilingual } from "../index";

export const fights = {
  foesLeft: (left: number) => ({ en: text`Monsters: ${left}`, ja: text`モンスター：${left}` }),
  /** What the grab button does with a rock. */
  pickUp: { en: text`Pick up`, ja: text`ひろう` },
  throwIt: { en: text`Throw`, ja: text`なげる` },
  dokkaAppears: { en: text`A wild Dokka appears!`, ja: text`ドッカがあらわれた！` },
  slimeKing: { en: text`Slime King`, ja: text`スライムの王{おう}` },
  /** With a boss's name, such as `slimeKing`. */
  bossAppears: (name: Bilingual) => ({
    en: concat(text`The `, name.en, text` appears!`),
    ja: concat(name.ja, text`があらわれた！`),
  }),
  bossIsBack: (name: Bilingual) => ({
    en: concat(text`The `, name.en, text` is back!`),
    ja: concat(name.ja, text`がもどってきた！`),
  }),
  bossBeaten: (name: Bilingual) => ({
    en: concat(text`You beat the `, name.en, text`!`),
    ja: concat(name.ja, text`をたおした！`),
  }),
  /** Where monsters have no boss. */
  allBeaten: {
    en: text`You beat them all! More will come soon.`,
    ja: text`ぜんぶたおした！またすぐに来{く}るよ。`,
  },
  /** On the "Oh no!" panel. */
  stillBeaten: {
    en: text`The monsters you beat stay beaten.`,
    ja: text`たおしたモンスターは、もどらないよ。`,
  },
};
