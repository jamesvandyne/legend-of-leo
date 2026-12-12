// Leo, drawn from the gear he uses: a hat, clothes, a sword and a shield in
// any mix. Every piece is drawn on the same 20 × 20 grid, around a head whose
// middle is at (8, 7), so any hat goes with any clothes.

import type { LookId, Outfit, Piece } from "../world/gear";

// Short ways to write the shapes the pieces are made of.
const fill = (d: string, color: string, more = "") => `<path d="${d}" fill="${color}" ${more}/>`;
const line = (d: string, color: string, width = 0.4) =>
  `<path d="${d}" fill="none" stroke="${color}" stroke-width="${width}" stroke-linecap="round"/>`;
const circle = (x: number, y: number, r: number, color: string, more = "") =>
  `<circle cx="${x}" cy="${y}" r="${r}" fill="${color}" ${more}/>`;
/** `n` dots in a circle, for fur, a mane or petals. */
const ring = (n: number, radius: number, r: number, color: string, cx = 8, cy = 6.3) =>
  Array.from({ length: n }, (_, i) => {
    const a = (i * 2 * Math.PI) / n;
    return circle(+(cx + radius * Math.cos(a)).toFixed(2), +(cy + radius * Math.sin(a)).toFixed(2), r, color);
  }).join("");
const star = (x: number, y: number, r: number, color: string, points = 5, inner = 0.45) =>
  fill(
    `M${Array.from({ length: points * 2 }, (_, i) => {
      const radius = i % 2 ? r * inner : r;
      const a = -Math.PI / 2 + (i * Math.PI) / points;
      return `${(x + radius * Math.cos(a)).toFixed(2)} ${(y + radius * Math.sin(a)).toFixed(2)}`;
    }).join("L")}Z`,
    color,
  );

// Parts that several pieces share, in their own colours.
const cloak = (color: string, collar = color) =>
  fill("M4.6 10.6L1.8 19.4H14.2L11.4 10.6Z", color) +
  fill("M3.3 9.6Q8 13.2 12.7 9.6L12.2 11.6Q8 13.8 3.8 11.6Z", collar);
const torso = (color: string, belt = "#5a3a1e", buckle = "#e0b030") =>
  fill("M5.3 11.4H10.7V16.8L8 17.4L5.3 16.8Z", color) +
  fill("M5.3 14.6H10.7V15.5H5.3Z", belt) +
  fill("M7.5 14.4H8.7V15.7H7.5Z", buckle);
const legs = (trousers: string, boots: string, cuffs: string) =>
  fill("M5.8 17H7.4V18.3H5.8zM8.6 17H10.2V18.3H8.6z", trousers) +
  fill("M5.4 18.1H7.6V20H5.4zM8.4 18.1H10.6V20H8.4z", boots) +
  fill("M5.4 18.1H7.6V18.6H5.4zM8.4 18.1H10.6V18.6H8.4z", cuffs);
const hood = (color: string) =>
  fill("M2.7 9.2Q1.6 .8 8 .8Q14.4 .8 13.3 9.2L11.9 9.4Q12.7 4.3 8 4.1Q3.3 4.3 4.1 9.4Z", color);
/** The part of a sword that glows when it is charged (`.glow .blade`). */
const blade = (d: string, color: string, edge: string, width = 0.6) =>
  fill(d, color, `class="blade" stroke="${edge}" stroke-width="${width}" stroke-linejoin="round"`);
const grip = (color: string) => fill("M16.7 13.5h1.6V17.4h-1.6z", color);

// Leo himself, the same in any gear.
const EARS = circle(3.4, 7.6, 1.15, "#e6b998") + circle(12.6, 7.6, 1.15, "#e6b998");
const HEAD = `<ellipse cx="8" cy="7" rx="4.4" ry="4.1" fill="#f3d2b3"/>`;
const FRINGE = "L12.2 6L11.6 6.4L11 4.6L10 5.7L9.2 4.4L8 5.7L7 4.4L6 5.7L5 4.6L4.4 6.4L3.8 6Z";
const HAIR = fill(`M3.3 8Q2.4 3 5 1.8L5.6.6L6.8 1.4L8.4.2L9.4 1.3L11 .8L11.2 2Q13.8 3.2 12.7 8${FRINGE}`, "#2b1e18");
/** His hair below a hat that covers the top of his head. */
const HAIR_UNDER_HAT = fill(`M3.3 8Q2.8 5 3.6 3.4H12.5Q13.3 5 12.7 8${FRINGE}`, "#2b1e18");
const shine = line("M5.4 2.8Q7 2 9 2.4", "#5e4535", 0.5);
const FACE =
  circle(6.6, 7.6, 0.7, "#2a1c14") +
  circle(9.4, 7.6, 0.7, "#2a1c14") +
  circle(6.85, 7.35, 0.24, "#fff") +
  circle(9.65, 7.35, 0.24, "#fff") +
  line("M7 9.3Q8 10.1 9 9.3", "#8a4a3a", 0.45);
const HAND = circle(17, 14, 1.6, "#f3d2b3");

interface Hat {
  /** Drawn behind his head, such as a mane. */
  back: string;
  front: string;
  /** Whether his ears show. */
  ears: boolean;
  /** Whether it covers the top of his hair. */
  coversHair: boolean;
}

interface Clothes {
  /** Drawn behind him, such as a cloak. */
  back: string;
  body: string;
  /** Drawn over his chin, such as a scarf. */
  front: string;
}

interface Look {
  hat: Hat;
  clothes: Clothes;
  sword: string;
  shield: string;
}

const ART: Readonly<Record<LookId, Look>> = {
  plain: {
    hat: {
      back: "",
      front: shine,
      ears: true,
      coversHair: false,
    },
    clothes: {
      back: cloak("#2a4f86"),
      body:
        torso("#b5562b") +
        fill("M7.1 11.4L8 12.7L8.9 11.4Z", "#efe3c8") +
        fill("M9.3 15.5H10.5V16.8H9.3Z", "#7a5230") +
        legs("#efe3c8", "#5a3a1e", "#7a5230"),
      front: "",
    },
    sword:
      blade("M16 2L17.5 0L19 2V12H16Z", "#e8eef5", "#44505c") +
      fill("M14.5 12h6v1.5h-6z", "#e0b030") +
      grip("#6b4423"),
    shield:
      circle(3.6, 14.4, 1.9, "#8a5a2e", `stroke="#e0b030" stroke-width=".45"`) +
      circle(3.6, 14.4, 0.55, "#e0b030"),
  },
  acorn: {
    hat: {
      back: "",
      front:
        fill("M7.5 1.4L7.8 0H9L8.6 1.4Z", "#4f2f14") +
        fill("M2.5 4.4Q2.6 .9 8 .9Q13.4 .9 13.5 4.4Q8 6 2.5 4.4Z", "#8a5426") +
        line("M4.4 2.2L6.4 4.9M7 1.1L10 4.9M10.4 1.5L12.6 4.3M11.6 2.2L9.6 4.9M9 1.1L6 4.9M5.6 1.5L3.4 4.3", "#63390f", 0.28),
      ears: true,
      coversHair: true,
    },
    clothes: {
      back:
        fill("M4.6 10.6L.9 15.6L2.7 16L1.6 19.4L5 18.2L8 19.6L11 18.2L14.4 19.4L13.3 16L15.1 15.6L11.4 10.6Z", "#c8591f") +
        line("M11.6 12L13 18.2M4.4 12L3 18.2", "#8f3a12", 0.3) +
        fill("M3.3 9.6Q8 13.2 12.7 9.6L12.2 11.8L10.4 12L9.4 13.2L8 12.4L6.6 13.2L5.6 12L3.8 11.8Z", "#ee9a38"),
      body:
        torso("#e3b23c") +
        legs("#8a5a2e", "#5a3a1e", "#c8591f"),
      front: "",
    },
    sword:
      blade("M17.5 0Q20.4 5 18.3 12H16.7Q14.6 5 17.5 0Z", "#f4e7c6", "#8a5426") +
      line("M17.5 2V11M17.5 5L18.6 3.8M17.5 5L16.4 3.8M17.5 8L18.7 6.8M17.5 8L16.3 6.8", "#8a5426", 0.3) +
      fill("M14.6 11.6Q17.5 13.4 20 11.6L19.4 13.5H15.4Z", "#8a5426") +
      grip("#63390f"),
    shield:
      fill("M1 13.4H6.4Q6.6 16.6 3.7 18.4Q.8 16.6 1 13.4Z", "#d99a4e", `stroke="#7a4a1c" stroke-width=".35"`) +
      fill("M.6 13.8Q.6 11.2 3.7 11.2Q6.8 11.2 6.8 13.8Z", "#7a4a1c") +
      line("M3.7 11.2V10.4", "#4f2f14", 0.7) +
      line("M2.3 14.6Q2.2 16 3 17", "#f6cf92", 0.45),
  },
  knight: {
    hat: {
      back: "",
      front:
        hood("#c3ced8") +
        line("M3.5 6Q3.4 3.4 8 3.3Q12.6 3.4 12.5 6", "#7d8a97", 0.35) +
        fill("M6.8 1.5Q7.4 0 10.4 .1Q14.2 .3 14.8 4Q12.4 1.9 8.6 2.2Z", "#d8323e") +
        circle(3.6, 7.8, 0.45, "#7d8a97") +
        circle(12.4, 7.8, 0.45, "#7d8a97"),
      ears: false,
      coversHair: true,
    },
    clothes: {
      back: cloak("#b3202c", "#8c1620"),
      body:
        torso("#c3ced8", "#7d8a97", "#b3202c") +
        line("M8 11.6V14.4M5.6 16H10.4", "#7d8a97", 0.3) +
        fill("M3.6 10.9Q5.6 10.2 6.6 11.6L5.8 13Q4 13 3.6 10.9ZM12.4 10.9Q10.4 10.2 9.4 11.6L10.2 13Q12 13 12.4 10.9Z", "#e2e9ef", `stroke="#7d8a97" stroke-width=".3"`) +
        legs("#8d99a6", "#c3ced8", "#e2e9ef"),
      front: "",
    },
    sword:
      blade("M15.5 2L17.5 0L19.5 2V12H15.5Z", "#eef3f8", "#55626f") +
      line("M17.5 2.4V10.6", "#9fb0c0", 0.6) +
      fill("M14 11.7h6v1.8h-6z", "#8c1620") +
      grip("#3c2a22") +
      circle(17.5, 17.8, 0.8, "#d8323e"),
    shield:
      fill("M.6 11.4H6.8V14.6Q6.6 17.6 3.7 18.8Q.8 17.6 .6 14.6Z", "#f4efe2", `stroke="#55626f" stroke-width=".5"`) +
      fill("M3.7 11.7H6.5V14.6H3.7ZM.9 14.6H3.7V18.4Q1 17.2 .9 14.6Z", "#b3202c") +
      fill("M2.2 16.4V13.1H2.9V13.7H3.4V13.1H4V13.7H4.5V13.1H5.2V16.4Z", "#e0b030"),
  },
  ninja: {
    hat: {
      back: "",
      front:
        hood("#2d3557") +
        fill("M3.4 4.6Q8 2.6 12.6 4.6L12.6 3Q8 1.2 3.4 3Z", "#e0413a") +
        fill("M6.2 2.1Q8 1.7 9.8 2.1V3.7Q8 3.2 6.2 3.7Z", "#d5dde6"),
      ears: false,
      coversHair: true,
    },
    clothes: {
      back:
        fill("M11 10.2Q14 9 15.4 10.6L14.2 11.2L15.6 12.6Q13 13.4 10.6 11.8Z", "#e0413a") +
        fill("M5 10.8L3.6 18H12.4L11 10.8Z", "#242a45"),
      body:
        torso("#39426a", "#e0413a", "#e0413a") +
        line("M6 11.6L8.6 14.2M10 11.6L7.4 14.2", "#8b96c4", 0.4) +
        legs("#39426a", "#242a45", "#8b96c4"),
      front: fill("M3.9 9.8Q8 13 12.1 9.8L12 11.6Q8 13.6 4 11.6Z", "#e0413a"),
    },
    sword:
      blade("M16.6 1.6L18.5 0V12H16.6Z", "#b9c6dc", "#242a45") +
      fill("M15.5 11.8h4v1.7h-4z", "#242a45") +
      grip("#e0413a") +
      line("M16.7 15.9L18.3 16.8M18.3 15.9L16.7 16.8", "#242a45", 0.3),
    shield:
      star(3.8, 14.6, 3.7, "#242a45", 4, 0.42) +
      star(3.8, 14.6, 3, "#c9d3e0", 4, 0.42) +
      circle(3.8, 14.6, 0.8, "#242a45"),
  },
  captain: {
    hat: {
      back: "",
      front:
        fill("M1 4.9Q1.6 1.4 5.4 1.5Q8 -1.1 10.6 1.5Q14.4 1.4 15 4.9Q8 2.7 1 4.9Z", "#17324f") +
        line("M1.3 4.7Q8 2.4 14.7 4.7", "#f0c64a", 0.5) +
        star(8, 2, 1.05, "#fff"),
      ears: true,
      coversHair: true,
    },
    clothes: {
      back:
        fill("M4.4 10.6L1.6 19H6L8 14L10 19H14.4L11.6 10.6Z", "#1f4a7a") +
        line("M5.8 18.4H2.5L4.6 11.8M10.2 18.4H13.5L11.4 11.8", "#f0c64a", 0.4),
      body:
        fill("M5.3 11.2H10.7V17H5.3Z", "#fff") +
        fill("M5.3 12H10.7V12.8H5.3ZM5.3 13.5H10.7V14.2H5.3ZM5.3 16H10.7V16.7H5.3Z", "#d8323e") +
        fill("M5.3 14.6H10.7V15.5H5.3Z", "#3b2417") +
        fill("M7.4 14.3H8.8V15.8H7.4Z", "#f0c64a") +
        fill("M3.8 10.4L6.3 11V17H4.4ZM12.2 10.4L9.7 11V17H11.6Z", "#1f4a7a") +
        legs("#fff", "#3b2417", "#6b4423"),
      front: "",
    },
    sword:
      blade("M15.9 12Q14.9 5 17.6 0Q20.4 4 18.7 12Z", "#e3f3f6", "#2f6672") +
      fill("M15.6 11.6H20V13H15.6Z", "#f0c64a") +
      grip("#3b2417") +
      line("M19.6 12.6Q20.2 16.4 17.8 17.2", "#f0c64a", 0.7),
    shield:
      line("M3.7 10.9V18.3M0 14.6H7.4M1.1 12L6.3 17.2M6.3 12L1.1 17.2", "#6b3f1c", 0.75) +
      circle(3.7, 14.6, 2.4, "#2f8fb0", `stroke="#a9682f" stroke-width=".95"`) +
      line("M3.7 12.4V16.8M1.5 14.6H5.9", "#a9682f", 0.45) +
      circle(3.7, 14.6, 0.8, "#f0c64a"),
  },
  snow: {
    hat: {
      back:
        circle(8, 6.2, 5.6, "#4f9fd0") +
        ring(14, 5.1, 1.05, "#fff"),
      front: shine,
      ears: false,
      coversHair: false,
    },
    clothes: {
      back:
        fill("M4.6 10.6L2.6 18H13.4L11.4 10.6Z", "#62b4e0") +
        Array.from({ length: 8 }, (_, i) => circle(2.8 + i * 1.49, 18, 0.95, "#fff")).join(""),
      body:
        fill("M5.2 11H10.8V17.2H5.2Z", "#62b4e0") +
        line("M8 11.6V17", "#fff", 0.8) +
        circle(6.8, 13, 0.35, "#e8674a") +
        circle(6.8, 15, 0.35, "#e8674a") +
        Array.from({ length: 6 }, (_, i) => circle(5 + i * 1.2, 11.3, 0.85, "#fff")).join("") +
        legs("#2f6f9c", "#e8674a", "#fff"),
      front: "",
    },
    sword:
      blade("M17.5 0L19 3.4L18.5 5L19.6 7.4L18.9 12H16.1L15.4 8.6L16.4 6L15.9 3.6Z", "#bfeaff", "#3a86b4") +
      line("M17.5 1.6L17.2 6L17.8 11", "#fff", 0.5) +
      fill("M14.4 11.7L17.5 12.6L20 11.7L19.4 13.6H15Z", "#3a86b4") +
      grip("#e8674a"),
    shield:
      fill("M3.7 11L6.9 12.8V16.5L3.7 18.3L.5 16.5V12.8Z", "#3a86b4", `stroke="#fff" stroke-width=".5"`) +
      line("M3.7 12.1V17.2M1.5 13.4L5.9 15.9M5.9 13.4L1.5 15.9M3 12.6L3.7 13.2L4.4 12.6M3 16.7L3.7 16.1L4.4 16.7", "#fff", 0.45),
  },
  dragon: {
    hat: {
      back: "",
      front:
        fill("M4.6 2.6Q2.4 2.2 2.6 0Q4.2 .4 6 1.6ZM11.4 2.6Q13.6 2.2 13.4 0Q11.8 .4 10 1.6Z", "#ffefcf") +
        hood("#c5352b") +
        fill("M7 1.2L8 0L9 1.2L8.6 3.2H7.4Z", "#f0913a") +
        circle(5.4, 2.9, 0.6, "#ffe45c") +
        circle(10.6, 2.9, 0.6, "#ffe45c") +
        line("M5.4 2.5V3.3M10.6 2.5V3.3", "#2a1c14", 0.3),
      ears: false,
      coversHair: true,
    },
    clothes: {
      back:
        fill("M5 11.4L.2 7.8L1 11.4L-.2 13L2 13.4L2.2 15.4L5.4 14.4ZM11 11.4L15.2 7.8L14.8 11L15.6 12.8L13.8 13.4L13.6 15.4L10.6 14.4Z", "#f0913a", `stroke="#8a1f1c" stroke-width=".4" stroke-linejoin="round"`) +
        fill("M10 16Q13 19.6 14.8 16.6L15.8 17L15 14.8L13.2 16L14 16.4Q13 17.6 10.6 14.6Z", "#c5352b"),
      body:
        fill("M5 11.2H11V17.4H5Z", "#c5352b") +
        fill("M6.3 11.4H9.7V17.2H6.3Z", "#ffd98a") +
        line("M6.3 13H9.7M6.3 14.6H9.7M6.3 16.2H9.7", "#d99a3f", 0.35) +
        legs("#c5352b", "#8a1f1c", "#ffd98a"),
      front: "",
    },
    sword:
      blade("M17.5 0Q19.8 2.4 18.6 4.6Q20.2 7 18.9 9Q19.4 10.6 18.9 12H16.1Q15 10 16 8Q14.8 5.8 16.4 4Q16 2 17.5 0Z", "#57242a", "#ff7a2e", 0.7) +
      line("M17.4 3.4Q18 5 17.3 6.8Q17 8.8 17.6 10.8", "#ffb04a", 0.5) +
      fill("M14.4 11.4L16 12H19L20 11.4L19.4 13.6H15.2Z", "#8a1f1c") +
      grip("#2f1a1a"),
    shield:
      fill("M.5 12Q3.7 10.6 6.9 12Q7.2 16.4 3.7 18.8Q.2 16.4 .5 12Z", "#c5352b", `stroke="#ffd98a" stroke-width=".5"`) +
      line("M1.4 13.4Q2.2 14.4 3 13.4Q3.7 14.4 4.5 13.4Q5.3 14.4 6.1 13.4M1.8 15Q2.6 16 3.4 15Q4.2 16 5.6 15M2.8 16.6Q3.7 17.6 4.6 16.6", "#ffb04a", 0.45),
  },
  samurai: {
    hat: {
      back: "",
      front:
        fill("M2.9 4.4Q3 1.4 8 1.4Q13 1.4 13.1 4.4L15.2 8.6L12.6 9.2L11.9 5Q8 3.6 4.1 5L3.4 9.2L.8 8.6Z", "#2a2230") +
        line("M2.5 6.2L1.6 8M13.5 6.2L14.4 8", "#c62f35", 0.7) +
        line("M3.2 4.5Q8 2.8 12.8 4.5", "#c62f35", 0.6) +
        fill("M3.8 0Q4.6 3.9 8 3.9Q11.4 3.9 12.2 0Q10.8 2.4 8 2.4Q5.2 2.4 3.8 0Z", "#f0c64a"),
      ears: false,
      coversHair: true,
    },
    clothes: {
      back: fill("M4 10.8H12L13.2 18.4H2.8Z", "#2a2230"),
      body:
        fill("M5.2 11.2H10.8V15H5.2Z", "#c62f35") +
        fill("M4.8 15.2H7.2V18H4.4ZM8.8 15.2H11.2L11.6 18H8.8ZM7.3 15.2H8.7V17.6H7.3Z", "#c62f35") +
        line("M5.4 12.6H10.6M5.4 13.9H10.6M4.8 16.5H11.4", "#f0c64a", 0.35) +
        fill("M1.9 10.8H5.2V15H1.4ZM14.1 10.8H10.8V15H14.6Z", "#c62f35") +
        line("M1.8 12.1H5M1.6 13.5H5M14.2 12.1H11M14.4 13.5H11", "#f0c64a", 0.35) +
        fill("M5 14.7H11V15.5H5Z", "#fff") +
        legs("#2a2230", "#2a2230", "#c62f35"),
      front: "",
    },
    sword:
      blade("M16.5 12Q15.8 5 18.8 0Q19.4 6 18.3 12Z", "#f1f5f9", "#4a5360", 0.5) +
      line("M17.3 11.4Q16.9 6 18.6 1.8", "#a9b6c4", 0.35)+`<ellipse cx="17.5" cy="12.6" rx="2.3" ry=".8" fill="#f0c64a"/>`+fill("M16.7 13.2h1.6V18.4h-1.6z", "#2a2230") +
      line("M16.9 15.9L18.1 16.7M18.1 15.9L16.9 16.7M16.9 17.2L18.1 18", "#fff", 0.28),
    shield:
      circle(3.7, 14.7, 3.1, "#2a2230", `stroke="#f0c64a" stroke-width=".5"`) +
      ring(5, 1.25, 0.85, "#ff9db5", 3.7, 14.7) +
      circle(3.7, 14.7, 0.6, "#f0c64a"),
  },
  wizard: {
    hat: {
      back: "",
      front:
        shine+line("M3.4 4.6Q8 2.6 12.6 4.6", "#e3e8f5", 0.75) +
        star(8, 3.1, 1.7, "#8fe4ff") +
        star(8, 3.1, 0.8, "#fff"),
      ears: true,
      coversHair: false,
    },
    clothes: {
      back:
        fill("M4.6 10.4L.8 19.6Q4.4 18.4 8 19.6Q11.6 18.4 15.2 19.6L11.4 10.4Z", "#37277a") +
        star(3, 18, 0.7, "#ffe9a0") +
        star(13.2, 17.6, 0.8, "#ffe9a0") +
        star(12.2, 13.8, 0.55, "#fff") +
        fill("M2.6 8.6Q3.4 12.6 8 12.6Q12.6 12.6 13.4 8.6L14.2 11.6Q8 15 1.8 11.6Z", "#5b43b5"),
      body:
        fill("M5.3 11.4H10.7L11.2 18H4.8Z", "#8a6ae0") +
        fill("M7.3 11.6H8.7V18H7.3Z", "#ffe9a0") +
        fill("M5.1 14.6H10.9V15.4H5.1Z", "#37277a") +
        star(8, 15, 0.9, "#fff") +
        legs("#37277a", "#37277a", "#ffe9a0"),
      front: "",
    },
    sword:
      blade("M17.5 0L18.6 3V12H16.4V3Z", "#d9ccff", "#5b43b5", 0.5) +
      star(17.5, 11.9, 2.5, "#5b43b5") +
      star(17.5, 11.9, 1.6, "#8fe4ff") +
      grip("#37277a") +
      star(17.5, 18.2, 1.1, "#8fe4ff"),
    shield:
      circle(3.7, 14.7, 3.1, "#241a57", `stroke="#e3e8f5" stroke-width=".5"`) +
      fill("M4.6 12.2A2.6 2.6 0 1 0 5.9 16.2A2.2 2.2 0 1 1 4.6 12.2Z", "#ffe9a0") +
      star(5.2, 13.9, 0.75, "#8fe4ff"),
  },
  brush: {
    hat: {
      back: fill("M12.6 3.6L15.6 2.8L14.8 4.2L15.8 5.6L12.4 4.8Z", "#fff"),
      front:
        shine+fill("M3.1 5.2Q8 2.6 12.9 5.2L12.8 3.6Q8 1.2 3.2 3.6Z", "#fff", `stroke="#cfc7b2" stroke-width=".2"`) +
        circle(8, 3.1, 0.85, "#d8323e") +
        line("M10.9 9.2L11.6 8.7", "#26222e", 0.5),
      ears: true,
      coversHair: false,
    },
    clothes: {
      back:
        fill("M4.6 10.6L1.4 18.6H14.6L11.4 10.6Z", "#f7f3e8") +
        fill("M1.8 17.5H14.2L14.6 18.8H1.4Z", "#26222e"),
      body:
        fill("M5.3 11.2H10.7V15H5.3Z", "#4b5fa8") +
        fill("M5 15H11L11.4 18.6H4.6Z", "#26222e") +
        line("M6.4 15.6L6.2 18.4M8 15.6V18.4M9.6 15.6L9.8 18.4", "#5a5468", 0.3) +
        line("M6.2 11.2L8 13.4L9.8 11.2", "#fff", 0.6) +
        fill("M3.9 10.4L6.2 11V17.4H3.6ZM12.1 10.4L9.8 11V17.4H12.4Z", "#f7f3e8", `stroke="#cfc7b2" stroke-width=".2"`) +
        legs("#fff", "#c99a5b", "#b3202c"),
      front: "",
    },
    sword:
      fill("M16.6 5H18.4V18.6H16.6Z", "#d8a95c") +
      line("M16.6 9H18.4M16.6 12H18.4M16.6 16.4H18.4", "#946a2a", 0.35) +
      blade("M15.9 5.2Q14.9 2.8 17.5 0Q20.1 2.8 19.1 5.2Z", "#fffaf0", "#26222e", 0.5) +
      fill("M16 2.5Q16.6 1 17.5 0Q18.4 1 19 2.5Q17.5 3.4 16 2.5Z", "#26222e") +
      fill("M15.9 4.9H19.1V6.3H15.9Z", "#b3202c"),
    shield: `<rect x=".6" y="11.6" width="6.2" height="6.2" rx=".8" fill="#d8323e" stroke="#fff" stroke-width=".4"/>`+line("M3.7 12.4V13.1M1.8 14.3V13.3H5.6V14.3M2.6 14.5H4.8L3.7 15.3V17Q3.7 17.3 3 17M1.6 15.8H5.8", "#fff", 0.5),
  },
  lion: {
    hat: {
      back:
        circle(3.3, 2.2, 1.5, "#b5651d") +
        circle(12.7, 2.2, 1.5, "#b5651d") +
        ring(13, 4.7, 1.65, "#b5651d", 8, 6.8) +
        ring(13, 4.2, 1.35, "#f0a93a", 8, 6.8),
      front:
        fill("M4.9 3.4L4.4 .2L6.4 1.6L8 0L9.6 1.6L11.6 .2L11.1 3.4Q8 2.6 4.9 3.4Z", "#ffd84a", `stroke="#a86f10" stroke-width=".3" stroke-linejoin="round"`) +
        circle(8, 2, 0.5, "#d8323e"),
      ears: false,
      coversHair: false,
    },
    clothes: {
      back:
        fill("M4.6 10.6L.8 19.6H15.2L11.4 10.6Z", "#8c1a4a") +
        fill("M1.3 18.3H14.7L15.2 19.8H.8Z", "#fff"),
      body:
        torso("#fff8e6", "#8c1a4a", "#f0c64a") +
        star(8, 13, 1, "#f0c64a") +
        fill("M4.6 10.9Q8 13 11.4 10.9L11 12Q8 13.6 5 12Z", "#f0c64a") +
        legs("#fff8e6", "#8c1a4a", "#f0c64a"),
      front: "",
    },
    sword:
      blade("M15.6 2.6L17.5 0L19.4 2.6L18.7 12H16.3Z", "#ffffff", "#b5651d") +
      line("M17.5 2.4V10.4", "#7fd0f5", 0.8) +
      star(17.5, 12.2, 2.5, "#f0a93a", 8, 0.6) +
      circle(17.5, 12.2, 1, "#d8323e") +
      grip("#8c1a4a"),
    shield:
      ring(10, 2.3, 1.05, "#b5651d", 3.7, 14.7) +
      circle(3.7, 14.7, 2.35, "#f6c453") +
      circle(2.8, 14.2, 0.38, "#2a1c14") +
      circle(4.6, 14.2, 0.38, "#2a1c14") +
      fill("M3.1 15.1H4.3L3.7 15.8Z", "#7a3b12") +
      line("M3.7 15.7Q3.1 16.6 2.5 16.1M3.7 15.7Q4.3 16.6 4.9 16.1", "#7a3b12", 0.35),
  },
};

function head({ back, front, ears, coversHair }: Hat): { behind: string; over: string } {
  return { behind: back, over: (ears ? EARS : "") + HEAD + (coversHair ? HAIR_UNDER_HAT : HAIR) + front };
}

/** Leo using this gear, as an SVG string. */
export function leoSvg(outfit: Outfit): string {
  const { back, body, front } = ART[outfit.clothes].clothes;
  const { behind, over } = head(ART[outfit.hat].hat);
  return (
    `<svg viewBox="0 0 20 20">${back}${behind}${body}${ART[outfit.shield].shield}${over}${front}${FACE}` +
    `<g class="sword">${ART[outfit.sword].sword}${HAND}</g></svg>`
  );
}

/** One piece on its own, for the shop: a hat is shown on Leo's head, and the
 *  others with nothing else. */
export function pieceSvg({ kind, look }: Piece): string {
  const art = ART[look];
  switch (kind) {
    case "hat": {
      const { behind, over } = head(art.hat);
      return `<svg viewBox="0 -.5 16 14">${behind}${over}${FACE}</svg>`;
    }
    case "clothes":
      return `<svg viewBox="-.5 8 17 12.2">${art.clothes.back}${art.clothes.body}${art.clothes.front}</svg>`;
    case "sword":
      return `<svg viewBox="13 -.5 7.8 19.8">${art.sword}</svg>`;
    case "shield":
      return `<svg viewBox="-.5 10 8 9.4">${art.shield}</svg>`;
  }
}
