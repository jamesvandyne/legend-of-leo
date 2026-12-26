// What Sophie does by herself when she isn't just following Leo: she brings
// the ball back, has a nap while he sleeps, and watches him at the Toy Shop.

import { dogBringsBall, dogTakesBall } from "./ball";
import { isPlaying, WATCH_FROM } from "./fair";
import { tellSophie } from "./sophie";
import type { Step, World3dState } from "./types";

/** She can take the ball from this near, once it is this low. */
const TAKE_REACH = 0.5;
const TAKE_HEIGHT = 0.5;
/** This near to Leo, she puts it down, this far in front of her. */
const GIVE_REACH = 1.25;
const NOSE = 0.4;

export const stepSophieJobs: Step = (world, _input, _seconds, emit) => {
  const { sophie, leo, sleep, ball, place } = world;
  if (sleep) {
    if (sophie.task?.type === "nap") return world;
    const bed = place.dogBed ?? { x: sophie.x, z: sophie.z, face: sophie.face };
    return tellSophie(world, { type: "nap", job: "nap", ...bed });
  }
  if (sophie.task?.job === "nap") return tellSophie(world, null);

  // A ride comes first. The ball waits.
  if (sophie.task?.job === "ride" || sophie.task?.job === "camel") return world;
  if (isPlaying(world)) return sophie.task?.job === "fair" ? world : tellSophie(world, { type: "goTo", job: "fair", ...WATCH_FROM });
  if (sophie.task?.job === "fair") return tellSophie(world, null);

  if (!ball || ball.thrown === null || ball.state === "held") return stopFetching(world);
  if (ball.state !== "fetched") {
    if (ball.height < TAKE_HEIGHT && Math.hypot(ball.x - sophie.x, ball.z - sophie.z) < TAKE_REACH) return dogTakesBall(world, sophie);
    return goTo(world, ball.x, ball.z);
  }
  if (Math.hypot(leo.x - sophie.x, leo.z - sophie.z) < GIVE_REACH) {
    const ahead = { x: sophie.x + Math.sin(sophie.face) * NOSE, z: sophie.z + Math.cos(sophie.face) * NOSE };
    return stopFetching(dogBringsBall(world, ahead, emit));
  }
  return goTo(dogTakesBall(world, sophie), leo.x + Math.sin(leo.face) * 0.8, leo.z + Math.cos(leo.face) * 0.8);
};

/** Tell her again only when it has moved, so she keeps her way there. */
function goTo(world: World3dState, x: number, z: number): World3dState {
  const { task } = world.sophie;
  if (task?.job === "ball" && task.type === "goTo" && Math.hypot(task.x - x, task.z - z) < 0.2) return world;
  return tellSophie(world, { type: "goTo", job: "ball", x, z });
}

const stopFetching = (world: World3dState): World3dState => (world.sophie.task?.job === "ball" ? tellSophie(world, null) : world);
