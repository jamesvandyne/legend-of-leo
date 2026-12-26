// A row of answer buttons in a panel over the picture, for a tap, a click or
// the keys 1 to 4.

import type { Input } from "../rules";

const DIGIT = /^(?:Digit|Numpad)([1-4])$/;
const STEPS: Record<string, number> = { ArrowLeft: -1, ArrowUp: -1, ArrowRight: 1, ArrowDown: 1 };

/** Put `count` buttons in `row`, and play them with keys while the panel is
 *  up. Hidden ones are passed over. */
export function createChoices(stage: HTMLElement, panel: HTMLElement, row: Element, count: number, press: (input: Partial<Input>) => void): HTMLButtonElement[] {
  const buttons = Array.from({ length: count }, (_, i) => {
    const button = document.createElement("button");
    button.type = "button";
    button.onclick = () => press({ answer: i });
    row.append(button);
    return button;
  });
  /** Not when the whole 3D world is hidden, either. */
  const isUp = () => !panel.hidden && stage.offsetParent !== null;
  window.addEventListener("keydown", (e) => {
    const digit = DIGIT.exec(e.code);
    if (!digit || !isUp() || e.repeat || e.ctrlKey || e.metaKey || e.altKey) return;
    e.preventDefault();
    press({ answer: Number(digit[1]) - 1 });
  });
  panel.addEventListener("keydown", (e) => {
    const shown = buttons.filter((b) => !b.hidden);
    const at = shown.indexOf(e.target as HTMLButtonElement);
    const pressing = e.key === " " || e.key === "Enter";
    // A key still held from the fight presses nothing, and keys don't
    // scroll the page. The fight's own keys don't hear a button's.
    if (pressing && (at < 0 || e.repeat)) e.preventDefault();
    if (pressing) e.stopPropagation();
    const step = e.key === "Tab" ? (e.shiftKey ? -1 : 1) : e.repeat ? 0 : (STEPS[e.key] ?? 0);
    // Tab stays among the buttons.
    if (e.key === "Tab") e.preventDefault();
    if (!step || !shown.length) return;
    // From the panel itself, only Shift and Tab goes to the last one.
    const from = at >= 0 ? at : e.key === "Tab" && step < 0 ? 0 : -step;
    shown[(from + step + shown.length) % shown.length].focus();
  });
  return buttons;
}
