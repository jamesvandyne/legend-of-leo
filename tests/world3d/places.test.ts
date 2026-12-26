import { describe, expect, it } from "vitest";
import { strings3d } from "../../src/text/world3d";
import { toHtml, type Bilingual } from "../../src/text";
import { fits, isOpen, reachableFrom, squareAt } from "../../src/world3d/rules/map";
import { getPlace, placeIds } from "../../src/world3d/rules/places";
import { LEO_RADIUS } from "../../src/world3d/rules/walk";

// Checks for every place in the 3D world, so a new one is covered as soon
// as it is listed.
describe.each(placeIds)("%s", (id) => {
  const place = getPlace(id);
  const { map } = place;
  const reachable = reachableFrom(map, map.start);
  const canReach = (x: number, z: number) => reachable.has(squareAt(map, x, z));

  it("gives Leo room to start", () => {
    expect(fits(map, map.start.x, map.start.z, LEO_RADIUS)).toBe(true);
  });

  it("lets him reach every way out", () => {
    for (const exit of place.exits) expect(canReach(exit.x, exit.z), `to ${exit.to}`).toBe(true);
  });

  it("leads to places that are built, away from their own ways out", () => {
    for (const { to, arrive } of place.exits) {
      expect(placeIds).toContain(to);
      const there = getPlace(to);
      expect(fits(there.map, arrive.x, arrive.z, LEO_RADIUS), `arriving in ${to}`).toBe(true);
      expect(reachableFrom(there.map, there.map.start).has(squareAt(there.map, arrive.x, arrive.z))).toBe(true);
      for (const exit of there.exits) expect(Math.hypot(exit.x - arrive.x, exit.z - arrive.z)).toBeGreaterThan(0.6);
    }
  });

  it("has a way back from everywhere it leads", () => {
    for (const { to } of place.exits) expect(getPlace(to).exits.map((e) => e.to)).toContain(id);
  });

  it("lets him stand at every station", () => {
    for (const s of place.stations) {
      let found = false;
      for (let dx = -s.reach; dx <= s.reach; dx += 0.2)
        for (let dz = -s.reach; dz <= s.reach; dz += 0.2)
          if (Math.hypot(dx, dz) <= s.reach && fits(map, s.x + dx, s.z + dz, LEO_RADIUS) && canReach(s.x + dx, s.z + dz)) found = true;
      expect(found, toHtml(s.hint.en)).toBe(true);
    }
  });

  it("has room to get up beside every bed", () => {
    for (const s of place.stations) if (s.use.type === "sleep") expect(fits(map, s.x, s.z, LEO_RADIUS)).toBe(true);
  });

  it("keeps people from being walked through", () => {
    for (const p of place.people) {
      expect(isOpen(map, squareAt(map, p.x, p.z)), toHtml(p.name.en)).toBe(false);
      expect(p.lines.length).toBeGreaterThan(0);
    }
  });
});

describe("the 3D world's text", () => {
  const isText = (v: unknown): v is Bilingual => typeof v === "object" && v !== null && "en" in v && "ja" in v;
  const collect = (v: unknown, path: string): [string, Bilingual][] =>
    isText(v) ? [[path, v]] : typeof v === "object" && v !== null ? Object.entries(v).flatMap(([k, x]) => collect(x, `${path}.${k}`)) : [];

  it.each(collect(strings3d, "strings3d"))("%s has well-formed furigana", (_, s) => {
    for (const html of [toHtml(s.en), toHtml(s.ja)]) expect(html).not.toMatch(/[{}]/);
    expect(toHtml(s.en)).not.toContain("<ruby>");
    // Kanji a child of nine may not know need furigana.
    expect(toHtml(s.ja).replace(/<ruby>.*?<\/ruby>/g, "")).not.toMatch(/\p{Script=Han}/u);
  });
});
