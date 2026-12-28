// How many gems Leo has, as a green gem and a number.

const GEM =
  '<svg viewBox="0 0 10 12"><path d="M5 .6 9.4 4 5 11.4.6 4z" fill="#25b85a" stroke="#000"/><path d="M5 1.8 3 4h4z" fill="#a5f5b9"/></svg>';

/** Show them in an element with the role of a picture. */
export function showGems(el: HTMLElement, gems: number): void {
  el.innerHTML = `${GEM}${gems}`;
  el.setAttribute("aria-label", `${gems} ${gems === 1 ? "gem" : "gems"}`);
}
