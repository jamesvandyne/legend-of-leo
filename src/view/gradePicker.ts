import { inline, toPlain, type Bilingual } from "../text";
import { strings } from "../text/strings";
import { lanternSvg } from "./lantern";

export interface GradePicker {
  /** Show which grades are selected, with a lit lantern under each grade
   *  the Ink King has been beaten with. */
  show(selected: readonly number[], inkKingGrades?: readonly number[]): void;
  setVisible(visible: boolean): void;
}

const plain = (b: Bilingual) => `${toPlain(b.en)} / ${toPlain(b.ja)}`;

/** The lantern under a grade the Ink King was beaten with, every pane lit. */
const WON_LANTERN = `<span class="won" aria-hidden="true">${lanternSvg(
  [0, 1, 2, 3].map(() => ({ lit: true })),
  "",
)}</span>`;

/** A row of grade buttons. Grades without data are shown but disabled. */
export function createGradePicker(
  container: HTMLElement,
  grades: readonly number[],
  available: readonly number[],
  onToggle: (grade: number) => void,
): GradePicker {
  container.innerHTML = `${inline(strings.grades)}: `;
  const buttons = grades.map((grade) => {
    const b = document.createElement("button");
    b.className = "b";
    b.textContent = String(grade);
    const label = plain(strings.grade(grade));
    if (available.includes(grade)) {
      b.setAttribute("aria-label", label);
    } else {
      b.disabled = true;
      b.setAttribute("aria-label", `${label} (${plain(strings.comingSoon)})`);
    }
    b.title = b.getAttribute("aria-label")!;
    b.dataset.label = b.title;
    b.onclick = () => {
      b.blur();
      onToggle(grade);
    };
    container.append(b);
    return b;
  });

  return {
    show(selected, inkKingGrades = []) {
      container.classList.toggle("has-won", inkKingGrades.length > 0);
      buttons.forEach((b, i) => {
        b.setAttribute("aria-pressed", String(selected.includes(grades[i])));
        const won = inkKingGrades.includes(grades[i]);
        b.classList.toggle("won", won);
        b.innerHTML = String(grades[i]) + (won ? WON_LANTERN : "");
        const label = b.dataset.label! + (won ? `, ${plain(strings.inkKingBeaten)}` : "");
        b.setAttribute("aria-label", label);
        b.title = label;
      });
    },
    setVisible(visible) {
      container.hidden = !visible;
    },
  };
}
