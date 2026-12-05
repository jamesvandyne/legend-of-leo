// The lantern Leo is putting back together, drawn as SVG.

/** One glass pane of the lantern. */
export interface Pane {
  lit: boolean;
  /** Lit just now, so it is celebrated. */
  fresh?: boolean;
  /** An extra class for the pane, such as a colour. */
  tint?: string;
}

/** The lantern: a handle, a cap, a glass pane for each piece (lit once
 *  found) and a base. `label` says what is lit, for screen readers; with
 *  none the picture is hidden from them. */
export function lanternSvg(panes: readonly Pane[], label: string): string {
  const step = 26 / panes.length;
  const glass = panes
    .map((p, i) => {
      const cls = ["pane", ...(p.lit ? ["lit"] : []), ...(p.fresh ? ["new"] : []), ...(p.tint ? [p.tint] : [])].join(" ");
      return `<rect class="${cls}" x="${7 + i * step}" y="17" width="${step - 1}" height="22" rx="1"/>`;
    })
    .join("");
  const a11y = label ? `role="img" aria-label="${label}"` : `aria-hidden="true"`;
  return `<svg viewBox="0 0 40 52" ${a11y}>
<path d="M13 9Q20 0 27 9" stroke="#c99a3b" stroke-width="2.2" fill="none"/>
<path d="M9 15L13 9H27L31 15Z" fill="#8a5a2b"/>
<rect x="5" y="15" width="30" height="26" rx="2" fill="#5b3a24"/>
${glass}
<path d="M7 41H33L30 47H10Z" fill="#8a5a2b"/>
</svg>`;
}
