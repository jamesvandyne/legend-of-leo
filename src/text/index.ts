// Bilingual text: every player-facing string is English plus Japanese.
//
// Write strings with the `text` tag. Japanese marks furigana with braces
// after the kanji they belong to: 読{よ}む becomes <ruby>読<rt>よ</rt></ruby>む.
// The kanji run right before "{" is the ruby base. Furigana markup applies
// only to the template itself, never to inserted values, so an answer such
// as a kanji square can never get furigana by accident.

export interface Text {
  readonly strings: readonly string[];
  readonly values: readonly (string | number)[];
}

export interface Bilingual {
  readonly en: Text;
  readonly ja: Text;
}

/** Tag for a piece of text: text`「${reading}」と読{よ}む`. */
export function text(strings: TemplateStringsArray, ...values: (string | number)[]): Text {
  return { strings: [...strings], values };
}

/** Pieces of text as one, each keeping its own furigana. */
export function concat(...parts: Text[]): Text {
  const strings = [""];
  const values: (string | number)[] = [];
  for (const p of parts) {
    strings[strings.length - 1] += p.strings[0];
    strings.push(...p.strings.slice(1));
    values.push(...p.values);
  }
  return { strings, values };
}

const RUBY = /(\p{Script=Han}+)\{([^{}]+)\}/gu;

const escapeHtml = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/** One piece of text as HTML, with furigana as <ruby>. */
export function toHtml(t: Text): string {
  return t.strings
    .map((s, i) => {
      const literal = escapeHtml(s).replace(RUBY, "<ruby>$1<rt>$2</rt></ruby>");
      return i < t.values.length ? literal + escapeHtml(String(t.values[i])) : literal;
    })
    .join("");
}

/** One piece of text as plain text, without furigana. */
export function toPlain(t: Text): string {
  return t.strings
    .map((s, i) => s.replace(RUBY, "$1") + (i < t.values.length ? String(t.values[i]) : ""))
    .join("");
}

/** One piece of text cut where its furigana goes, for drawing on a canvas. */
export function pieces(t: Text): { readonly words: string; readonly reading?: string }[] {
  return t.strings.flatMap((s, i) => {
    const cut = s.split(RUBY);
    const found = cut.flatMap((words, k) => (k % 3 === 0 ? [{ words }] : k % 3 === 1 ? [{ words, reading: cut[k + 1] }] : []));
    return [...found, { words: i < t.values.length ? String(t.values[i]) : "" }].filter((p) => p.words);
  });
}

/** "English / 日本語" on one line. Several messages are joined with a space. */
export function inline(...messages: Bilingual[]): string {
  return messages.map((m) => `${toHtml(m.en)} / ${toHtml(m.ja)}`).join(" ");
}

/** Several messages, one per line, each "English / 日本語". */
export function lines(...messages: Bilingual[]): string {
  return messages.map((m) => inline(m)).join("<br>");
}

/** English above Japanese. */
export function stacked(m: Bilingual): string {
  return `${toHtml(m.en)}<br>${toHtml(m.ja)}`;
}

/** A time in whole seconds as a clock shows it: 83 becomes "1:23". */
export function clockText(seconds: number): string {
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;
}
