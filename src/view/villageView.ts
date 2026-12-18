// Draws the village: a picture with a button for each building.

import { stacked, type Bilingual } from "../text";
import { strings } from "../text/strings";
import { canEnterBuilding, type Building, type BuildingKind } from "../world/village";
import { DOT, markHtml, plain } from "./marks";

// The village green, drawn on a 100 × 75 grid like the overworld: sheep on the
// hills behind, a stream down the right for the mill's wheel, sand paths from
// the rose arch at the bottom to a back row and a front row of buildings, and
// a duck pond and a well between the rows.
const LAND = `<rect width="100" height="75" fill="#74b253"/><rect width="100" height="20" fill="#a9dcf2"/><g fill="#fff" opacity=".85"><ellipse cx="17" cy="6" rx="6" ry="1.7"/><ellipse cx="21" cy="4.8" rx="4" ry="1.8"/><ellipse cx="82" cy="5" rx="6" ry="1.6"/></g><path d="M0 17Q14 8 30 15Q46 7 62 15Q80 7 100 16V24H0Z" fill="#8cc068"/><path d="M0 21Q25 13 48 20Q75 14 100 20V26H0Z" fill="#74b253"/><g transform="translate(27 18.6)"><path d="M-1.3 0V2M1.2 0V2" stroke="#3a3430" stroke-width=".5"/><ellipse rx="2.4" ry="1.5" fill="#fbf7ea"/><circle cx="2.3" cy="-.5" r=".85" fill="#3a3430"/></g><g transform="translate(73 18.4)"><path d="M-1.3 0V2M1.2 0V2" stroke="#3a3430" stroke-width=".5"/><ellipse rx="2.4" ry="1.5" fill="#fbf7ea"/><circle cx="2.3" cy="-.5" r=".85" fill="#3a3430"/></g><g transform="translate(79 20)"><path d="M-1.3 0V2M1.2 0V2" stroke="#3a3430" stroke-width=".5"/><ellipse rx="2.4" ry="1.5" fill="#fbf7ea"/><circle cx="2.3" cy="-.5" r=".85" fill="#3a3430"/></g><g transform="translate(3 30) scale(1)"><rect x="-.8" y="-5" width="1.6" height="5" fill="#6b4526"/><circle cx="-2.6" cy="-6.6" r="3" fill="#2f6b3a"/><circle cx="2.6" cy="-6.4" r="3" fill="#2f6b3a"/><circle cy="-9" r="3.7" fill="#3c8048"/></g><g transform="translate(97 30) scale(1)"><rect x="-.8" y="-5" width="1.6" height="5" fill="#6b4526"/><circle cx="-2.6" cy="-6.6" r="3" fill="#2f6b3a"/><circle cx="2.6" cy="-6.4" r="3" fill="#2f6b3a"/><circle cy="-9" r="3.7" fill="#3c8048"/></g><g transform="translate(33 30) scale(0.8)"><rect x="-.8" y="-5" width="1.6" height="5" fill="#6b4526"/><circle cx="-2.6" cy="-6.6" r="3" fill="#2f6b3a"/><circle cx="2.6" cy="-6.4" r="3" fill="#2f6b3a"/><circle cy="-9" r="3.7" fill="#3c8048"/></g><g transform="translate(68 30) scale(0.8)"><rect x="-.8" y="-5" width="1.6" height="5" fill="#6b4526"/><circle cx="-2.6" cy="-6.6" r="3" fill="#2f6b3a"/><circle cx="2.6" cy="-6.4" r="3" fill="#2f6b3a"/><circle cy="-9" r="3.7" fill="#3c8048"/></g>
<path d="M93 23Q86 30 92 38Q99 46 93 56Q88 66 96 76" stroke="#4f9ec4" stroke-width="6" fill="none" stroke-linecap="round"/><path d="M93 23Q86 30 92 38Q99 46 93 56Q88 66 96 76" stroke="#6bb8dc" stroke-width="4.2" fill="none" stroke-linecap="round"/>
<path d="M50 75Q47 62 50 34M17 33Q30 46 49 44Q66 46 79 34" stroke="#dcc08a" stroke-width="5.5" fill="none" stroke-linecap="round"/><path d="M22 59Q34 56 47 57M76 59Q65 56 53 57" stroke="#dcc08a" stroke-width="4" fill="none" stroke-linecap="round"/>
<g transform="translate(31 49.5) scale(.6) translate(-17 -61)"><ellipse cx="17" cy="61" rx="11" ry="5" fill="#4f9ec4"/><ellipse cx="17" cy="60.4" rx="9.5" ry="3.8" fill="#6bb8dc"/><g fill="#fff"><ellipse cx="14" cy="60" rx="1.7" ry="1"/><circle cx="15.5" cy="58.8" r=".8"/><ellipse cx="20" cy="61.5" rx="1.5" ry=".9"/><circle cx="18.7" cy="60.4" r=".7"/></g><path d="M16.1 58.8H17.2M18 60.4H17" stroke="#e8902a" stroke-width=".6"/></g>
<g transform="translate(66 51.5) scale(.75)"><path d="M-4 -3V-9M4 -3V-9" stroke="#6b4526" stroke-width="1"/><path d="M-6 -8.4L0 -13L6 -8.4Z" fill="#8a4a2e"/><rect x="-5" y="-3.6" width="10" height="5" rx="1" fill="#9a9488"/><path d="M-5 -1.2H5M-2 -3.6V-1.2M2 -3.6V-1.2M0 -1.2V1.4" stroke="#777065" stroke-width=".5"/><ellipse cy="-3.6" rx="5" ry="1.1" fill="#4a5c6b"/><path d="M0 -9V-4.6" stroke="#3a3430" stroke-width=".4"/></g>
<circle cx="6" cy="70" r=".8" fill="#ffe173"/><circle cx="10" cy="72" r=".8" fill="#ffe173"/><circle cx="40" cy="51" r=".8" fill="#ffe173"/><circle cx="60" cy="52" r=".8" fill="#ffe173"/><circle cx="84" cy="70" r=".8" fill="#ffe173"/>`;

const ROSE_ARCH = `<g fill="none" stroke="#f1e6cd" stroke-width="1.2"><path d="M24 66H39M24 69.4H39M61 66H76M61 69.4H76"/><path d="M26 64V72M30 64V72M34 64V72M66 64V72M70 64V72M74 64V72"/></g>
<path d="M40.5 73V61Q40.5 56.4 50 56.4Q59.5 56.4 59.5 61V73" fill="none" stroke="#7a5230" stroke-width="2"/><path d="M40.5 69V61Q40.5 56.4 50 56.4Q59.5 56.4 59.5 61V69" fill="none" stroke="#3c8048" stroke-width="2.8" stroke-dasharray="2.4 1.3" stroke-linecap="round"/>
<circle cx="40.2" cy="66" r=".8" fill="#e8567a"/><circle cx="41" cy="61" r=".8" fill="#e8567a"/><circle cx="44" cy="57.6" r=".8" fill="#e8567a"/><circle cx="48" cy="56" r=".8" fill="#e8567a"/><circle cx="52.5" cy="56.6" r=".8" fill="#e8567a"/><circle cx="56.6" cy="57.2" r=".8" fill="#e8567a"/><circle cx="59.2" cy="61.6" r=".8" fill="#e8567a"/><circle cx="59.8" cy="66.4" r=".8" fill="#e8567a"/>`;

/** A thatched cottage with its door boarded up. */
const cottage = (thatch: string, ridge: string) => `<rect x="5" y="-19.5" width="2.8" height="7" fill="#9a8f82"/><rect x="4.6" y="-20" width="3.6" height="1.2" fill="#7d7368"/>
<rect x="-8.5" y="-9.5" width="17" height="9.5" fill="#f4ead2"/><g stroke="#4a2f1c" stroke-width="1" fill="none"><path d="M-8 -9.5V0M8 -9.5V0M-4 -9.5V0M4 -9.5V0M-8 -5H-4M4 -5H8M-8 -5L-4 -9M8 -5L4 -9"/></g>
<rect x="-2.6" y="-6.6" width="5.2" height="6.6" fill="#6b4526"/><path d="M-3.2 -5.6L3.2 -1.4M3.2 -5.6L-3.2 -1.4" stroke="#b08a58" stroke-width="1.2"/>
<path d="M-11.5 -7.6Q-9 -11 -6.5 -17.2Q0 -18.8 6.5 -17.2Q9 -11 11.5 -7.6Q8 -8.8 5.5 -8.2Q0 -9.6 -5.5 -8.2Q-8 -8.8 -11.5 -7.6Z" fill="${thatch}"/><path d="M-6.5 -17.2Q0 -18.8 6.5 -17.2L7.2 -15.4L5 -16.2L3 -15.2L1 -16.2L-1 -15.2L-3 -16.2L-5 -15.2L-7.2 -15.4Z" fill="${ridge}"/>`;

const SCHOOL = `<rect x="-15.5" y="-1.4" width="31" height="1.6" fill="#9a8f82"/><rect x="-14" y="-12" width="28" height="10.8" fill="#f7eed8"/>
<g stroke="#4a2f1c" stroke-width="1.1" fill="none"><path d="M-13.5 -12V-1.4M13.5 -12V-1.4M-5.2 -12V-1.4M5.2 -12V-1.4M-13.5 -4.4H-5.2M5.2 -4.4H13.5M-13.5 -1.6L-11 -4.2M13.5 -1.6L11 -4.2"/></g>
<g fill="#ffd977" stroke="#4a2f1c" stroke-width=".6"><rect x="-11.6" y="-10" width="4.6" height="4.4"/><rect x="7" y="-10" width="4.6" height="4.4"/><path d="M-9.3 -10V-5.6M-11.6 -7.8H-7M9.3 -10V-5.6M7 -7.8H11.6"/></g>
<path d="M-3.2 -1.3V-6.2Q-3.2 -9 0 -9Q3.2 -9 3.2 -6.2V-1.3Z" fill="#7a4a24" stroke="#4a2f1c" stroke-width=".6"/><path d="M0 -9V-1.4" stroke="#4a2f1c" stroke-width=".4"/><circle cx="1" cy="-4.8" r=".4" fill="#e0b030"/>
<path d="M-18 -9.8Q-14.5 -14 -12 -21.4Q0 -23.4 12 -21.4Q14.5 -14 18 -9.8Q13 -11.4 9 -10.6Q0 -12 -9 -10.6Q-13 -11.4 -18 -9.8Z" fill="#cfa650"/>
<path d="M-12 -21.4Q0 -23.4 12 -21.4L12.9 -19L10 -20.2L7 -18.8L4 -20.2L1.5 -18.8L-1.5 -20.2L-4 -18.8L-7 -20.2L-10 -18.8L-12.9 -19Z" fill="#a98136"/>
<path d="M-7 -10.6L0 -18.6L7 -10.6Z" fill="#f7eed8" stroke="#4a2f1c" stroke-width="1.1"/><g transform="translate(0 -12.9) scale(0.8)"><path d="M0 -1.5Q-2.2 -2.8 -4.4 -2V1.6Q-2.2 .8 0 2Q2.2 .8 4.4 1.6V-2Q2.2 -2.8 0 -1.5ZM0 -1.5V2" fill="#fdf6dc" stroke="#8a5a2b" stroke-width=".5"/></g>
<rect x="-2.4" y="-27" width="4.8" height="5" fill="#f7eed8" stroke="#4a2f1c" stroke-width=".7"/><path d="M-1 -23.4Q-1 -26 0 -26Q1 -26 1 -23.4Z" fill="#e0b030"/><path d="M-3.6 -26.8L0 -31L3.6 -26.8Z" fill="#8a4a2e"/>`;

/** The gear shop: a cottage like the others, open for trade, with a striped
 *  awning, a hat and a shield in the window and a sword on its sign. */
const SHOP = `<rect x="5" y="-19.5" width="2.8" height="7" fill="#9a8f82"/><rect x="4.6" y="-20" width="3.6" height="1.2" fill="#7d7368"/>
<rect x="-10" y="-10" width="20" height="10" fill="#f4ead2"/><path d="M-9.5 -10V0M9.5 -10V0M3 -10V0" stroke="#4a2f1c" stroke-width="1"/>
<rect x="4.2" y="-6.8" width="4.4" height="6.8" fill="#4a2f1c"/><rect x="4.8" y="-6.2" width="3.2" height="6.2" fill="#ffd977"/>
<rect x="-8.4" y="-6.4" width="10" height="4.8" fill="#ffd977" stroke="#4a2f1c" stroke-width=".7"/><path d="M-8.8 -1.5H2" stroke="#7a4a24" stroke-width="1.1"/>
<path d="M-7.4 -2.3Q-7.2 -4.8 -5.4 -4.8Q-3.6 -4.8 -3.4 -2.3Z" fill="#2d3557"/><path d="M-7.2 -3.2Q-5.4 -4 -3.6 -3.2" stroke="#e0413a" stroke-width=".7" fill="none"/><path d="M-1.8 -5.2H1V-3.6Q.8 -2.4 -.4 -1.9Q-1.6 -2.4 -1.8 -3.6Z" fill="#b3202c" stroke="#fff" stroke-width=".4"/>
<path d="M-13 -8.6Q-10.5 -12 -8 -18.2Q0 -19.8 8 -18.2Q10.5 -12 13 -8.6Q0 -11 -13 -8.6Z" fill="#c9a24e"/><path d="M-8 -18.2Q0 -19.8 8 -18.2L8.7 -16.4L6 -17.2L4 -16.2L2 -17.2L0 -16.2L-2 -17.2L-4 -16.2L-6 -17.2L-8.7 -16.4Z" fill="#a98136"/>
<path d="M-9.4 -9.8H9.4L10.4 -6.8H-10.4Z" fill="#fff"/><path d="M-9.4 -9.8H-6.7L-7.4 -6.8H-10.4ZM-4 -9.8H-1.3L-1.5 -6.8H-4.5ZM1.3 -9.8H4L4.5 -6.8H1.5ZM6.7 -9.8H9.4L10.4 -6.8H7.4Z" fill="#d8323e"/>
<circle cy="-13.6" r="2.7" fill="#fdf6dc" stroke="#4a2f1c" stroke-width=".7"/><path d="M0 -15.6V-12.6" stroke="#7d8a97" stroke-width=".9"/><path d="M-1.1 -12.7H1.1M0 -12.6V-11.5" stroke="#7a4a24" stroke-width=".7"/>`;

/** The Number Mill: a stone mill with × on its sign and sacks at the door,
 *  and a water wheel turning at its side (styles.css), fed by a channel. A
 *  little left of the middle, to leave room for the wheel. */
const MILL = `<g transform="translate(-1.8 0)"><path d="M2 -1H20V3.4Q10 5 3 2.4Z" fill="#6bb8dc"/><path d="M8 1.6H12M11 3H15.5" stroke="#fff" stroke-width=".4"/>
<rect x="-12" y="-11" width="16" height="11" fill="#c3bdae"/><path d="M-12 -8H4M-12 -5H4M-12 -2.2H4M-9 -11V-8M-4 -11V-8M1 -11V-8M-11 -8V-5M1.5 -8V-5M-10 -5V-2.2M1 -5V-2.2M-11 -2.2V0M2 -2.2V0" stroke="#958f80" stroke-width=".4"/>
<path d="M-6.4 0V-4.6Q-6.4 -7 -4 -7Q-1.6 -7 -1.6 -4.6V0Z" fill="#7a4a24" stroke="#4a2f1c" stroke-width=".6"/><circle cx="-2.6" cy="-3" r=".35" fill="#e0b030"/>
<g transform="translate(-4 0)"><path d="M-10.8 -9Q-9 -12.5 -6.6 -18.4Q0 -20 6.6 -18.4Q9 -12.5 10.4 -9Q0 -11.4 -10.8 -9Z" fill="#c9a24e"/><path d="M-6.6 -18.4Q0 -20 6.6 -18.4L7.2 -16.6L5 -17.4L3 -16.4L1 -17.4L-1 -16.4L-3 -17.4L-5 -16.4L-7.2 -16.6Z" fill="#a98136"/><circle cy="-13.6" r="2.8" fill="#fdf6dc" stroke="#4a2f1c" stroke-width=".7"/><path d="M-1.2 -14.8L1.2 -12.4M1.2 -14.8L-1.2 -12.4" stroke="#b3202c" stroke-width=".9" stroke-linecap="round"/></g>
<g fill="#eadcb8" stroke="#9a8250" stroke-width=".4"><path d="M-13.6 0Q-14.4 -3.4 -12.4 -4.2H-11Q-9 -3.4 -9.8 0Z"/><path d="M-12.6 -4.2L-13 -5.2H-10.4L-10.8 -4.2Z"/></g>
<path d="M20 -14.4H9.6" stroke="#7a5230" stroke-width="1.4"/><path d="M20 -15.2H9.4Q8 -15 7.6 -11" stroke="#6bb8dc" stroke-width=".9" fill="none"/>
<g transform="translate(9.6 -6)"><g class="millwheel"><g stroke="#6b4526" fill="none"><circle r="6" stroke-width="1"/><circle r="3.4" stroke-width=".6"/>${[0, 45, 90, 135, 180, 225, 270, 315]
  .map((turn) => `<path d="M0 0V-7M-1.4 -7H1.4" transform="rotate(${turn})" stroke-width=".9"/>`)
  .join("")}</g><circle r="1.2" fill="#4a2f1c"/></g></g></g>`;

/** The Word Bakery: a thatched shop with smoke from its brick chimney, loaves
 *  in the window, a round brick oven at its side and a loaf on its sign. */
const BAKERY = `<g fill="#fff" opacity=".85"><circle cx="-7.6" cy="-25.6" r="1.3"/><circle cx="-6" cy="-28" r="1.8"/><circle cx="-3.4" cy="-30.4" r="2.2"/></g>
<rect x="-10" y="-23" width="5" height="15" fill="#b5583a"/><path d="M-10 -20.5H-5M-10 -18H-5M-10 -15.5H-5M-7.5 -23V-20.5M-8.8 -20.5V-18M-6.2 -20.5V-18M-7.5 -18V-15.5" stroke="#8a3d26" stroke-width=".4"/><rect x="-10.6" y="-24" width="6.2" height="1.5" fill="#8a3d26"/>
<path d="M8 0V-3.6Q8 -7.6 12 -7.6Q16 -7.6 16 -3.6V0Z" fill="#b5583a"/><path d="M8 -2.4H16M8.4 -5H15.6M10.4 -7V-5M13.6 -7V-5" stroke="#8a3d26" stroke-width=".4"/><path d="M10 0V-2.2Q10 -4.4 12 -4.4Q14 -4.4 14 -2.2V0Z" fill="#3a1408"/><path d="M10.8 0Q10.6 -2 12 -3.2Q13.4 -2 13.2 0Z" fill="#ff9d2e"/>
<rect x="-10" y="-10" width="19" height="10" fill="#fae3bb"/><path d="M-9.5 -10V0M8.5 -10V0M2.8 -10V0" stroke="#4a2f1c" stroke-width="1"/>
<path d="M3.9 0V-5Q3.9 -7.2 5.8 -7.2Q7.7 -7.2 7.7 -5V0Z" fill="#3f7a5a" stroke="#4a2f1c" stroke-width=".5"/><path d="M3.9 -3.2H7.7" stroke="#4a2f1c" stroke-width=".5"/>
<rect x="-8.2" y="-7.6" width="9.8" height="6" fill="#ffe9b0" stroke="#4a2f1c" stroke-width=".7"/><path d="M-8 -4.7H1.4" stroke="#7a4a24" stroke-width=".6"/><g fill="#d98a34" stroke="#8a4a14" stroke-width=".3"><ellipse cx="-6" cy="-5.8" rx="1.4" ry=".9"/><ellipse cx="-3" cy="-5.8" rx="1.2" ry=".9"/><ellipse cx="-.2" cy="-5.8" rx="1.2" ry=".9"/><rect x="-7.4" y="-3.6" width="3.8" height="1.7" rx=".8"/><rect x="-2.8" y="-3.6" width="3.8" height="1.7" rx=".8"/></g><path d="M-8.8 -1.3H2.2" stroke="#7a4a24" stroke-width="1"/><path d="M-13 -8.6Q-10.5 -12 -8 -18.2Q0 -19.8 8 -18.2Q10.5 -12 13 -8.6Q0 -11 -13 -8.6Z" fill="#c9a24e"/><path d="M-8 -18.2Q0 -19.8 8 -18.2L8.7 -16.4L6 -17.2L4 -16.2L2 -17.2L0 -16.2L-2 -17.2L-4 -16.2L-6 -17.2L-8.7 -16.4Z" fill="#a98136"/>
<circle cy="-13.6" r="3" fill="#fdf6dc" stroke="#4a2f1c" stroke-width=".7"/><path d="M-2 -12.4V-13.6Q-2 -15 0 -15Q2 -15 2 -13.6V-12.4Z" fill="#d98a34" stroke="#8a4a14" stroke-width=".4"/><path d="M-.9 -14.5L-.5 -13.4M.4 -14.6L.8 -13.5" stroke="#8a4a14" stroke-width=".4"/>`;

/** The Kanji Workshop: a timber barn with a slate roof, its doors open on a
 *  bench with a 木 block, a hammer on its sign and logs at its side. */
const WORKSHOP = `<rect x="-11.5" y="-11" width="22" height="11" fill="#b27a45"/><path d="M-9 -11V0M-6.6 -11V0M6.6 -11V0M8.6 -11V0" stroke="#8a5a30" stroke-width=".4"/>
<rect x="-4.6" y="-8.4" width="9" height="8.4" fill="#2f1c10"/><path d="M-3.8 -2.6H3.6M-3 -2.6V0M2.8 -2.6V0" stroke="#c98f4a" stroke-width=".9"/><rect x="-2" y="-6.6" width="3.8" height="3.6" fill="#e8b873" stroke="#7a4a1f" stroke-width=".3"/><text x="-.1" y="-3.75" font-size="2.9" font-weight="700" text-anchor="middle" fill="#2f1a08">木</text>
<g fill="#8d5a2d" stroke="#4a2f1c" stroke-width=".5"><path d="M-4.6 -8.6L-8.6 -7.8V.4L-4.6 0ZM4.4 -8.6L8.4 -7.8V.4L4.4 0Z"/><path d="M-4.6 -7.6L-8.6 -.8M4.4 -7.6L8.4 -.8"/></g>
<path d="M-14 -10L-9.6 -19.4H8.6L13 -10Z" fill="#5b7480"/><path d="M-10.7 -17H9.7M-11.8 -14.7H10.8M-12.9 -12.4H11.9M-6 -19.4V-17M0 -19.4V-17M5 -19.4V-17M-8 -17V-14.7M-3 -17V-14.7M3 -17V-14.7M7 -17V-14.7M-10 -14.7V-12.4M-6 -14.7V-12.4M6 -14.7V-12.4M-8 -12.4V-10M8.5 -12.4V-10" stroke="#435963" stroke-width=".4"/>
<circle cy="-13.8" r="3" fill="#fdf6dc" stroke="#4a2f1c" stroke-width=".7"/><g transform="translate(0 -13.8) rotate(40)"><path d="M0 -1V2.1" stroke="#a8682f" stroke-width=".8"/><rect x="-1.7" y="-2" width="3.4" height="1.4" rx=".3" fill="#5c6670"/></g>
<g fill="#e0b987" stroke="#6b4526" stroke-width=".6"><circle cx="11.6" cy="-1.3" r="1.5"/><circle cx="14.6" cy="-1.3" r="1.5"/><circle cx="13.1" cy="-3.9" r="1.5"/></g>`;

/** Each kind of building, drawn around the middle of its base. */
const BUILDINGS: Record<BuildingKind, string> = {
  dojo: SCHOOL,
  shop: SHOP,
  mill: MILL,
  bakery: BAKERY,
  workshop: WORKSHOP,
  comingSoon: cottage("#c9a24e", "#a98136"),
};

/** How far the buildings stand above the middle of their labels, on the grid. */
const ABOVE_LABEL = 4.4;

const LABELS: Record<BuildingKind, Bilingual> = {
  dojo: strings.school,
  shop: strings.shop,
  mill: strings.mill,
  bakery: strings.bakery,
  workshop: strings.workshop,
  comingSoon: strings.buildingSoon,
};

const picture = (buildings: readonly Building[], leo: string) =>
  `<svg class="land" viewBox="0 0 100 75" aria-hidden="true">${LAND}${buildings
    .map(
      ({ kind, spot, scale = 1 }) =>
        `<g transform="translate(${spot.x} ${spot.y * 0.75 - ABOVE_LABEL * scale}) scale(${scale})">${BUILDINGS[kind]}</g>`,
    )
    .join("")}${ROSE_ARCH}</svg><div class="visitor" aria-hidden="true">${leo}</div>`;

export interface VillageView {
  /** Draw the buildings, and `leo` (an SVG string) at the arch, with keyboard
   *  focus on the open building of kind `focus`. With `dojoNews`, the school
   *  pulses: its book has new kanji to show. */
  render(buildings: readonly Building[], leo: string, focus: BuildingKind, dojoNews: boolean): void;
}

export function createVillageView(el: HTMLElement, onPick: (building: Building) => void): VillageView {
  return {
    render(buildings, leo, focus, dojoNews) {
      el.innerHTML = picture(buildings, leo);
      let start: HTMLButtonElement | undefined;
      for (const building of buildings) {
        const open = canEnterBuilding(building);
        const status = open ? "open" : "comingSoon";
        const label = LABELS[building.kind];
        const news = building.kind === "dojo" && dojoNews;
        const b = document.createElement("button");
        b.className = `place ${status}${news ? " new" : ""}`;
        b.style.left = `${building.spot.x}%`;
        b.style.top = `${building.spot.y}%`;
        // Not `disabled`, so every building can still be reached and read with Tab.
        b.setAttribute("aria-disabled", String(!open));
        b.innerHTML = `${stacked(label)}${markHtml(status)}${news ? DOT : ""}`;
        b.setAttribute("aria-label", plain(label, ...(news ? [strings.bookNews] : [])));
        if (open) b.onclick = () => onPick(building);
        el.append(b);
        if (open && building.kind === focus) start = b;
      }
      start?.focus();
    },
  };
}
