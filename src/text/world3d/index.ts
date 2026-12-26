// Every player-facing string of the 3D world, in English and Japanese, by
// place. Written like strings.ts: see there for how furigana is marked.

import { text } from "../index";
import { cityStrings, hotelStrings } from "./city";
import { fights } from "./fights";

export const strings3d = {
  // Places
  forest: { en: text`The Forest`, ja: text`森{もり}` },
  town: { en: text`Maple Town`, ja: text`かえで町{まち}` },
  home: { en: text`Leo’s Room`, ja: text`レオの部屋{へや}` },
  city: cityStrings,
  hotel: hotelStrings,

  ...fights,
};
