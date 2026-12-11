// How a place on a map shows whether it can be entered: a mark on its
// button and a note read out by screen readers.

import { toPlain, type Bilingual } from "../text";
import { strings } from "../text/strings";

export type MapStatus = "open" | "cleared" | "comingSoon" | "locked";

/** Spoken labels: "English / 日本語", several joined with commas, without furigana. */
export const plain = (...parts: Bilingual[]) =>
  parts.map((b) => `${toPlain(b.en)} / ${toPlain(b.ja)}`).join(", ");

/** What to add to a button's label for each status. */
export const NOTE: Record<MapStatus, Bilingual[]> = {
  open: [],
  cleared: [strings.cleared],
  comingSoon: [strings.comingSoon],
  locked: [strings.locked],
};

const MARK: Record<MapStatus, string> = { open: "", cleared: "✅", comingSoon: "🔒", locked: "🔒" };

/** A dot on something that has news to see. */
export const DOT = `<span class="dot" aria-hidden="true"></span>`;

/** The corner mark for a status, or nothing for an open place. */
export function markHtml(status: MapStatus): string {
  return MARK[status] ? `<span class="mark" aria-hidden="true">${MARK[status]}</span>` : "";
}
