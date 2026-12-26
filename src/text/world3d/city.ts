// Skyline City and its hotel.

import { text } from "../index";

export const cityStrings = {
  name: { en: text`Skyline City`, ja: text`スカイラインシティ` },

  // Signs
  hotelSign: { en: text`GRAND HOTEL`, ja: text`グランドホテル` },
  statue: { en: text`The Big Statue`, ja: text`大{おお}きな像{ぞう}` },
  hotDogs: { en: text`Hot Dogs`, ja: text`ホットドッグ` },
  arcadeSign: { en: text`ARCADE`, ja: text`ゲームセンター` },
  closed: { en: text`CLOSED`, ja: text`おやすみ` },

  doorman: { en: text`Doorman`, ja: text`ドアマン` },
  doormanSays: [
    { en: text`Welcome to the Grand Hotel!`, ja: text`グランドホテルへようこそ！` },
    { en: text`Lovely day in the city!`, ja: text`いい天気{てんき}ですね！` },
    { en: text`Mind the taxis, young man!`, ja: text`タクシーに気{き}をつけてね！` },
    { en: text`What a fine dog you have!`, ja: text`すてきな犬{いぬ}ですね！` },
  ],
  hotDogSeller: { en: text`Hot dog seller`, ja: text`ホットドッグ屋{や}さん` },
  hotDogSellerSays: [
    { en: text`Hot dogs! Get your hot dogs!`, ja: text`ホットドッグ、いかがですか！` },
    { en: text`One for you, and one for Sophie?`, ja: text`きみに一{ひと}つ、ソフィーにも一{ひと}つ？` },
    { en: text`Best hot dogs in Skyline City!`, ja: text`この町{まち}でいちばんおいしいよ！` },
  ],
};

export const hotelStrings = {
  lobby: { en: text`Grand Hotel`, ja: text`グランドホテル` },
  suite: { en: text`Room 7`, ja: text`７号室{ごうしつ}` },

  // Signs
  reception: { en: text`Reception`, ja: text`うけつけ` },
  lift: { en: text`Lift`, ja: text`エレベーター` },
  television: { en: text`Leo TV`, ja: text`レオテレビ` },

  receptionist: { en: text`Receptionist`, ja: text`うけつけの人{ひと}` },
  receptionistSays: [
    { en: text`Welcome to the Grand Hotel, Leo!`, ja: text`レオくん、グランドホテルへようこそ！` },
    { en: text`Your room is upstairs, room 7.`, ja: text`お部屋{へや}は上{うえ}の７号室{ごうしつ}です。` },
    { en: text`Take the stairs or the lift!`, ja: text`かいだんか、エレベーターでどうぞ！` },
    { en: text`Dogs are very welcome here!`, ja: text`犬{いぬ}もいっしょにとまれますよ！` },
  ],
};
