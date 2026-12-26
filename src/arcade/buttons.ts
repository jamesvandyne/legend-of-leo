import { inline, stacked, type Bilingual } from "../text";

/** How long the button after a game does nothing, so a mashed key or a
 *  finger still playing can't press it. */
const WAIT_SECONDS = 0.8;

export function button(label: Bilingual, className: string, onPress: () => void): HTMLButtonElement {
  const b = document.createElement("button");
  b.className = `b ${className}`;
  b.innerHTML = className.includes("wide") ? stacked(label) : inline(label);
  b.onclick = onPress;
  return b;
}

/** A button that wakes up, and takes focus, a moment after it is put up. */
export function lateButton(label: Bilingual, onPress: () => void): { el: HTMLButtonElement; wait(seconds: number): void } {
  let left = WAIT_SECONDS;
  const el = button(label, "go", () => left <= 0 && onPress());
  el.setAttribute("aria-disabled", "true");
  return {
    el,
    wait(seconds) {
      if (left <= 0) return;
      left -= seconds;
      if (left > 0) return;
      el.removeAttribute("aria-disabled");
      el.focus();
    },
  };
}
