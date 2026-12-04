// The small sound and music toggles in the corner: an icon each, crossed
// out when that sound is off.

import type { Bilingual } from "../text";
import { plain } from "./marks";

export const SPEAKER_ICON = `<path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor"/><path d="M16 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round"/>`;
export const NOTE_ICON = `<path d="M9 17V6l10-2v11" stroke="currentColor" stroke-width="2" fill="none" stroke-linejoin="round"/><ellipse cx="6.5" cy="17.5" rx="3" ry="2.5" fill="currentColor"/><ellipse cx="16.5" cy="15.5" rx="3" ry="2.5" fill="currentColor"/>`;
const CROSS = `<path class="cross" d="M4 4l16 16" stroke-width="2.5" stroke-linecap="round"/>`;

/** Draw a toggle's icon and name it for screen readers and on hover. */
export function showSoundIcon(button: HTMLElement, icon: string, name: Bilingual, on: boolean): void {
  button.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true">${icon}${on ? "" : CROSS}</svg>`;
  button.setAttribute("aria-pressed", String(on));
  button.setAttribute("aria-label", plain(name));
  button.title = plain(name);
}
