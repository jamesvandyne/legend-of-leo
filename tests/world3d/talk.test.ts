import { describe, expect, it } from "vitest";
import { createWorld3d, goTo } from "../../src/world3d/rules";
import { placeIds, getPlace } from "../../src/world3d/rules/places";
import { cuesFor3d } from "../../src/world3d/sound";
import { playFor } from "./helpers";

const [mum] = getPlace("town").people;
const near = { x: mum.x, z: mum.z + 1.4, face: Math.PI };
const greetings = (events: ReturnType<typeof playFor>["events"]) => events.filter((e) => e.type === "greeted");

describe("people starting to talk", () => {
  it("happens once when Leo comes near, and again when he comes back", () => {
    const first = playFor(createWorld3d("town", near), {}, 6);
    // Mum and Dad are at the same table.
    expect(greetings(first.events)).toHaveLength(2);
    const away = playFor(goTo(first.state, "town", { ...near, z: near.z + 1.5 }), {}, 0.1);
    expect(greetings(away.events)).toHaveLength(0);
    expect(away.state.talking).toEqual([]);
    expect(greetings(playFor(away.state, { z: -1 }, 0.6).events)).toHaveLength(2);
  });

  it("sounds brighter from Mum and Dad than from anyone else", () => {
    const people = placeIds.flatMap((id) => getPlace(id).people);
    expect(people.filter((p) => p.family)).toHaveLength(2);
    for (const person of people) expect(cuesFor3d([{ type: "greeted", person }])).toEqual([{ name: person.family ? "helloFamily" : "hello" }]);
  });
});
