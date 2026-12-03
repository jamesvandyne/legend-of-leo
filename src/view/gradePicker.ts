import { inline, toPlain, type Bilingual } from "../text";
import { strings } from "../text/strings";

export interface GradePicker {
  show(selected: readonly number[]): void;
  setVisible(visible: boolean): void;
}

const plain = (b: Bilingual) => `${toPlain(b.en)} / ${toPlain(b.ja)}`;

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
    b.onclick = () => {
      b.blur();
      onToggle(grade);
    };
    container.append(b);
    return b;
  });

  return {
    show(selected) {
      buttons.forEach((b, i) => b.setAttribute("aria-pressed", String(selected.includes(grades[i]))));
    },
    setVisible(visible) {
      container.hidden = !visible;
    },
  };
}
