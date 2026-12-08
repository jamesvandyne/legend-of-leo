import { strings } from "../text/strings";
import { plain } from "./marks";

/** A kanji's three stars, filled as far as it has earned. */
export function bookStarsHtml(stars: number): string {
  const marks = [1, 2, 3].map((n) => `<i${n <= stars ? ' class="on"' : ""}>★</i>`).join("");
  return `<span class="kstars" role="img" aria-label="${plain(strings.starsLabel(stars))}">${marks}</span>`;
}
