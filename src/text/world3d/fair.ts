// The Toy Shop's games.

import { text, type Bilingual } from "../index";

export const fairStrings = {
  sign: { en: text`Toy Shop Carnival!`, ja: text`おもちゃ屋{や}さんのおまつり！` },
  whack: { en: text`Whack-a-Slime`, ja: text`スライムたたき` },
  cans: { en: text`Knock Down the Cans`, ja: text`かんたおし` },
  playWhack: { en: text`Play Whack-a-Slime`, ja: text`スライムたたきをする` },
  playCans: { en: text`Throw at the cans`, ja: text`かんたおしをする` },
  readyGo: { en: text`Ready… Go!`, ja: text`よーい、ドン！` },
  lineUp: { en: text`Throw when the arrow lines up!`, ja: text`矢印{やじるし}がかんに向{む}いたら、投{な}げよう！` },

  // While playing
  score: { en: text`Score`, ja: text`とくてん` },
  time: { en: text`Time`, ja: text`のこり` },
  best: { en: text`Best`, ja: text`さいこう` },
  balls: { en: text`Balls`, ja: text`ボール` },
  down: { en: text`Down`, ja: text`たおした` },

  // How it went
  points: (n: number): Bilingual => ({ en: text`Time! Score: ${n}`, ja: text`おしまい！ ${n}点{てん}` }),
  allDown: { en: text`You knocked them all down!`, ja: text`ぜんぶたおしたよ！` },
  someDown: (n: number): Bilingual => ({ en: text`${n} of 6 cans down. Try again!`, ja: text`6このうち${n}こたおした。もう一回{いっかい}！` }),
  won: (n: number): Bilingual => ({ en: n === 1 ? text`+1 ticket` : text`+${n} tickets`, ja: text`チケット ＋${n}まい` }),

  // The board on the wall
  tickets: { en: text`Tickets`, ja: text`チケット` },
  bestScore: { en: text`Best score`, ja: text`さいこうとくてん` },

  ken: { en: text`Ken the toy seller`, ja: text`おもちゃ屋{や}のケンさん` },
  kenLines: [
    { en: text`Step right up! Step right up!`, ja: text`いらっしゃい、いらっしゃい！` },
    { en: text`Whack-a-Slime: bonk them with your sword!`, ja: text`スライムたたきは、けんでスライムをポカン！` },
    { en: text`Knock down all six cans to win!`, ja: text`かんを6こぜんぶたおしたら、大当{おおあ}たり！` },
    { en: text`Gold slimes are worth 3 points!`, ja: text`金{きん}のスライムは3点{てん}だよ！` },
  ],
};
