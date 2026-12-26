// Who Leo is near enough to talk to. The view shows what they say; this only
// tells when someone starts, for the sound.

import type { Person, Spot, Step } from "./types";

/** How near Leo is when someone talks to him. */
const TALK_REACH = 2.4;

export const inTalkReach = (leo: Spot, person: Person): boolean => Math.hypot(leo.x - person.x, leo.z - person.z) < TALK_REACH;

export const stepTalk: Step = (world, _input, _seconds, emit) => {
  const { place, leo, talking } = world;
  const now = place.people.filter((p) => inTalkReach(leo, p));
  if (now.length === talking.length && now.every((p) => talking.includes(p))) return world;
  for (const person of now) if (!talking.includes(person)) emit({ type: "greeted", person });
  return { ...world, talking: now };
};
