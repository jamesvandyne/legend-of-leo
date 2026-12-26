// Every player-facing string of the 3D world, in English and Japanese, by
// place. Written like strings.ts: see there for how furigana is marked.

import { text } from "../index";
import { battleText } from "./battles";
import { desertText } from "./desert";
import { cityStrings, hotelStrings } from "./city";
import { fairStrings } from "./fair";
import { fights } from "./fights";
import { townStrings } from "./town";
import { arcadeText } from "./arcade";

export const strings3d = {
  // Places
  forest: { en: text`The Forest`, ja: text`森{もり}` },
  town: { en: text`Maple Town`, ja: text`かえで町{まち}` },
  workshop: { en: text`Kanji Workshop`, ja: text`漢字{かんじ}の工作室{こうさくしつ}` },
  cafe: { en: text`Coffee Shop`, ja: text`コーヒーのお店{みせ}` },
  bakery: { en: text`Word Bakery`, ja: text`ことばのパン屋{や}` },
  toys: { en: text`Toy Shop`, ja: text`おもちゃ屋{や}` },
  school: { en: text`Kanji School`, ja: text`漢字{かんじ}の学校{がっこう}` },
  home: { en: text`Leo’s Room`, ja: text`レオの部屋{へや}` },
  city: cityStrings,
  hotel: hotelStrings,

  ...fights,

  battle: battleText,

  ...townStrings,

  fair: fairStrings,

  arcade: arcadeText,

  desert: desertText,
};
