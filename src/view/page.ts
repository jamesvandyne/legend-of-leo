import { inline, stacked } from "../text";
import { strings, type StaticStringKey } from "../text/strings";

/** Fill every element with data-text="key" from the string catalog.
 *  data-layout="stacked" puts the Japanese under the English. */
export function fillText(root: ParentNode): void {
  for (const el of root.querySelectorAll<HTMLElement>("[data-text]")) {
    const s = strings[el.dataset.text as StaticStringKey];
    el.innerHTML = el.dataset.layout === "stacked" ? stacked(s) : inline(s);
  }
}
