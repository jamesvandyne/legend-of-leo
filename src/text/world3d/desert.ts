// Sunny Dunes, the desert: its places, its camels and what is in it.

import { text } from "../index";

export const desertText = {
  name: { en: text`Sunny Dunes`, ja: text`ひなた砂漠{さばく}` },
  ouch: { en: text`Ouch! Prickly cactus!`, ja: text`いたっ！ サボテンのとげだ！` },

  // The Camel Park
  camelPark: { en: text`Camel Park`, ja: text`らくだ公園{こうえん}` },
  rideCamel: { en: text`Ride the camel`, ja: text`らくだに乗{の}る` },
  getOff: { en: text`Get off the camel`, ja: text`らくだからおりる` },
  riding: { en: text`Leo and Sophie ride the camel!`, ja: text`レオとソフィーがらくだに乗{の}ったよ！` },
  hopOff: { en: text`Leo and Sophie hop off.`, ja: text`レオとソフィーがらくだからおりたよ。` },

  // The King Cobra
  cobra: { en: text`King Cobra`, ja: text`キングコブラ` },
  cobraRises: { en: text`The King Cobra rises out of the sand!`, ja: text`砂{すな}の中{なか}からキングコブラがあらわれた！` },
  bites: { en: text`Answer to block the bite!`, ja: text`答{こた}えて、かみつきをふせごう！` },
  blockedNow: { en: text`Blocked!`, ja: text`ふせいだ！` },
  wrongNow: { en: text`Ouch! Look at the answer.`, ja: text`いたっ！ 答{こた}えはこれだよ。` },
  lateNow: { en: text`Too slow! Look at the answer.`, ja: text`時間{じかん}ぎれ！ 答{こた}えはこれだよ。` },
  timeLeft: { en: text`Seconds left`, ja: text`のこりの秒数{びょうすう}` },
  /** After it, with the whole fact, such as "6 × 7 = 42". */
  biteOver: {
    blocked: (fact: string) => ({ en: text`Blocked! ${fact}`, ja: text`ふせいだ！ ${fact}` }),
    wrong: (fact: string) => ({ en: text`Ouch! ${fact}`, ja: text`いたっ！ ${fact}` }),
    late: (fact: string) => ({ en: text`Too slow! ${fact}`, ja: text`時間{じかん}ぎれ！ ${fact}` }),
  },
};
