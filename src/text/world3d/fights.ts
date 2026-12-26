// The 3D World's monsters.

import { text } from "../index";

export const fights = {
  foesLeft: (left: number) => ({ en: text`Monsters: ${left}`, ja: text`モンスター：${left}` }),
  /** What the grab button does with a rock. */
  pickUp: { en: text`Pick up`, ja: text`ひろう` },
  throwIt: { en: text`Throw`, ja: text`なげる` },
  forestCleared: {
    en: text`You beat them all! More will come soon.`,
    ja: text`ぜんぶたおした！またすぐに来{く}るよ。`,
  },
  /** On the "Oh no!" panel. */
  stillBeaten: {
    en: text`The monsters you beat stay beaten.`,
    ja: text`たおしたモンスターは、たおしたままだよ。`,
  },
};
