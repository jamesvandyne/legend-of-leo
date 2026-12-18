// Builds .scratch/village/five-buildings.html from the real village art
// (src/view/villageView.ts) and the bakery/workshop exteriors in
// .scratch/village-buildings/options.html.
import { readFileSync, writeFileSync } from "node:fs";

const root = "/Users/jamesvandyne/code/legend-of-leo";
const view = readFileSync(`${root}/src/view/villageView.ts`, "utf8");
const old = readFileSync(`${root}/.scratch/village-buildings/options.html`, "utf8");

const range = (n) => Array.from({ length: n }, (_, i) => i);
const tpl = (src, name) => {
  const m = src.match(new RegExp(`const ${name}\\s*=\\s*(\`[\\s\\S]*?\`);`));
  if (!m) throw new Error(name);
  return new Function("range", `return ${m[1]};`)(range);
};
const LAND = tpl(view, "LAND");
const ARCH = tpl(view, "ROSE_ARCH");
const SCHOOL = tpl(view, "SCHOOL");
const SHOP = tpl(view, "SHOP");
const MILL = tpl(view, "MILL").replaceAll('class="millwheel"', 'class="spin"');
const LEO = old.match(/LEO=(`[^`]*`)/) && new Function(`return ${old.match(/LEO=(`[^`]*`)/)[1]};`)();
const THATCH = old.match(/const THATCH='([^']*)'/)[1];
const art = (k) => {
  const m = old.match(new RegExp(`\\n${k}:(\`[\\s\\S]*?\`)[,}]`));
  return new Function("THATCH", "range", `return ${m[1]};`)(THATCH, range);
};
const BAKERY = art("bakery");
const WORKSHOP = art("workshop");

// The backdrop: sky, hills, sheep and trees, without the paths, pond and well.
const BACK = LAND.slice(0, LAND.indexOf('<path d="M50 75Q47'));
const POND_AT = (x, y, s = 1) =>
  `<g transform="translate(${x} ${y}) scale(${s}) translate(-17 -61)">${LAND.match(/<ellipse cx="17" cy="61"[\s\S]*?stroke-width=".6"\/>/)[0]}</g>`;
const WELL_AT = (x, y, s = 1) =>
  `<g transform="translate(${x} ${y}) scale(${s}) translate(-83 -64)">${LAND.match(/<g transform="translate\(83 64\)">[\s\S]*?<\/g>/)[0]}</g>`;
const FLOWERS = (pts) => pts.map(([x, y]) => `<circle cx="${x}" cy="${y}" r=".8" fill="#ffe173"/>`).join("");
const path = (d, w = 5.5) => `<path d="${d}" stroke="#dcc08a" stroke-width="${w}" fill="none" stroke-linecap="round"/>`;
const STREAM = (d) =>
  `<path d="${d}" stroke="#4f9ec4" stroke-width="6" fill="none" stroke-linecap="round"/><path d="${d}" stroke="#6bb8dc" stroke-width="4.2" fill="none" stroke-linecap="round"/>`;

const ART = { shop: SHOP, school: SCHOOL, mill: MILL, bakery: BAKERY, workshop: WORKSHOP };
const NAME = {
  shop: ["Gear Shop", "そうびの<ruby>店<rt>みせ</rt></ruby>"],
  school: ["Kanji School", "<ruby>漢字<rt>かんじ</rt></ruby>の<ruby>学校<rt>がっこう</rt></ruby>"],
  mill: ["Number Mill", "<ruby>数<rt>かず</rt></ruby>の<ruby>水車小屋<rt>すいしゃごや</rt></ruby>"],
  bakery: ["Word Bakery", "ことばのパン<ruby>屋<rt>や</rt></ruby>"],
  workshop: ["Kanji Workshop", "<ruby>漢字<rt>かんじ</rt></ruby>の<ruby>工作室<rt>こうさくしつ</rt></ruby>"],
};
const NEW = new Set(["bakery", "workshop"]);

// Like villageView: a building stands ABOVE grid units above its label's middle,
// and a spot is in percent of the picture (y × 0.75 on the grid).
const ABOVE = 4.4;
function picture(o) {
  const blds = o.b
    .map(([k, x, y, s = 1]) => `<g transform="translate(${x} ${y * 0.75 - ABOVE * s}) scale(${s})">${ART[k]}</g>`)
    .join("");
  const labels = o.b
    .map(([k, x, y]) => `<div class="p${NEW.has(k) ? " new" : ""}" style="left:${x}%;top:${y}%">${NAME[k][0]}<small lang="ja">${NAME[k][1]}</small></div>`)
    .join("");
  return `<div class="v"><svg viewBox="0 0 100 75" aria-hidden="true">${BACK}${o.ground}${blds}${ARCH}</svg><div class="leo">${LEO}</div>${labels}</div>`;
}

const options = [
  {
    id: "A",
    title: "A · Two rows",
    lead: "The three buildings we have move up the hill and get a little smaller, as if further away. The bakery and the workshop stand in front, either side of the rose arch, so they are the first things Leo walks past. The pond and the well tuck in between.",
    good: "Least change: the back row is today's village. Tab order reads like a book: back row, then front row.",
    bad: "The front row hides some of the green. Back-row buildings are about 15% smaller.",
    ground:
      path("M50 75Q47 62 50 34M17 33Q30 46 49 44Q70 46 83 33") +
      path("M22 59Q34 56 47 57M78 59Q66 56 53 57", 4) +
      POND_AT(30, 49.5, 0.6) +
      WELL_AT(68, 51.5, 0.75) +
      FLOWERS([[6, 70], [10, 72], [90, 71], [94, 69], [40, 51], [60, 52]]),
    b: [
      ["shop", 17, 45, 0.85],
      ["school", 50, 43, 0.85],
      ["mill", 82, 45, 0.85],
      ["bakery", 21, 85],
      ["workshop", 79, 85],
    ],
  },
  {
    id: "B",
    title: "B · School in the middle",
    lead: "The Kanji School stands in the middle of the green, with a building in each corner: the shop and the mill up the hill, the bakery and the workshop down by the fence. Leo walks in through the rose arch straight to the school's door.",
    good: "The school stays the heart of the village and the biggest building. Four corners leave room to add more later by moving the corner buildings back.",
    bad: "The pond and the well go. The corner buildings sit close above one another, so there is little green left between them.",
    ground:
      path("M50 75Q48 62 50 42") +
      path("M14 50Q30 50 44 55M86 50Q70 50 56 55M20 30Q30 36 38 34M80 30Q70 36 62 34", 3.6) +
      FLOWERS([[30, 64], [34, 68], [70, 66], [66, 70], [8, 47], [92, 47], [26, 42], [74, 42]]),
    b: [
      ["shop", 15, 40, 0.85],
      ["mill", 84, 40, 0.85],
      ["school", 50, 59],
      ["bakery", 17, 86, 0.9],
      ["workshop", 83, 86, 0.9],
    ],
  },
  {
    id: "C",
    title: "C · Two rows, by a stream",
    lead: "Like A, but a stream comes down the hill on the right. The Number Mill sits on it, so its wheel has real water, and the workshop stacks its logs on the bank below. The bakery stays by the pond on the left.",
    good: "Everything from A, and the mill makes sense at last. A stream also gives later buildings (a boathouse?) somewhere to go.",
    bad: "More new drawing than A, and the right side is busier than the left.",
    ground:
      STREAM("M93 23Q86 30 92 38Q99 46 93 56Q88 66 96 76") +
      path("M50 75Q47 62 50 34M17 33Q30 46 49 44Q66 46 79 34") +
      path("M22 59Q34 56 47 57M76 59Q65 56 53 57", 4) +
      POND_AT(31, 49.5, 0.6) +
      WELL_AT(66, 51.5, 0.75) +
      FLOWERS([[6, 70], [10, 72], [40, 51], [60, 52], [84, 70]]),
    b: [
      ["shop", 16, 45, 0.85],
      ["school", 49, 43, 0.85],
      ["mill", 82, 45, 0.85],
      ["bakery", 21, 85],
      ["workshop", 76, 85],
    ],
  },
];

const css = `*{box-sizing:border-box;min-width:0}
body{margin:0;padding:24px 16px 48px;background:#1d3b2a;color:#fdf6dc;font:16px/1.45 system-ui,"Hiragino Maru Gothic ProN",sans-serif}
main{max-width:1260px;margin:auto}h1{font-size:28px;line-height:1.15;margin:0 0 6px}h2{font-size:22px;margin:0 0 4px}
.lead{max-width:70ch;margin:0 0 28px}rt{font-size:.55em}
.opt{display:grid;grid-template-columns:minmax(0,560px) minmax(0,340px) minmax(220px,1fr);gap:20px;align-items:start;margin-bottom:44px}
@media (max-width:1000px){.opt{grid-template-columns:1fr}}
.cap{font-size:13px;opacity:.75;margin:6px 0 0}
.v{position:relative;aspect-ratio:4/3;border-radius:10px;overflow:hidden;box-shadow:0 0 0 3px #c99a3b;color:#222;container-type:inline-size}
.v>svg{position:absolute;inset:0;width:100%;height:100%}
.leo{position:absolute;left:43%;bottom:2%;width:14%}.leo svg{display:block;width:100%}
.p{position:absolute;transform:translate(-50%,-50%);border:3px solid #c99a3b;border-radius:10px;background:#fdf6dc;font-size:clamp(9px,2.8cqi,13px);font-weight:700;line-height:1.5;padding:1px 6px;white-space:nowrap;text-align:center;box-shadow:0 0 10px 3px #ffe45c}
.p small{display:block;font-size:.85em;font-weight:400;line-height:1.4}.p.new{border-color:#e0413a}
.phone{max-width:340px}.notes p{margin:0 0 10px;font-size:15px}.notes b{color:#ffe173}
.spin{animation:spin 14s linear infinite;transform-box:fill-box;transform-origin:center}@keyframes spin{to{transform:rotate(360deg)}}
@media (prefers-reduced-motion:reduce){.spin{animation:none}}`;

const html = `<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Village with five buildings</title><style>${css}</style></head><body><main>
<h1>Room for five buildings</h1>
<p class="lead">Three ways to fit the Word Bakery and the Kanji Workshop into the village picture next to the Gear Shop, the Kanji School and the Number Mill. Each is drawn at a laptop size and at a phone's width (labels are the real size there, which is where they crowd). The two new buildings have red-edged labels. The art is the game's own, from <code>villageView.ts</code>, with the bakery and workshop from the earlier cottage mockups.</p>
${options
  .map(
    (o) => `<section class="opt"><div>${picture(o)}<p class="cap">Laptop width</p></div><div class="phone">${picture(o)}<p class="cap">Phone width (340px)</p></div><div class="notes"><h2>${o.title}</h2><p>${o.lead}</p><p><b>Good:</b> ${o.good}</p><p><b>Watch:</b> ${o.bad}</p></div></section>`,
  )
  .join("\n")}
</main></body></html>`;

writeFileSync(`${root}/.scratch/village/five-buildings.html`, html);
console.log("ok", html.length);
