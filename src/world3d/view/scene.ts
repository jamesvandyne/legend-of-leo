// The 3D world on a canvas: the light, the camera, the place Leo is in, and
// everyone in it.

import {
  ACESFilmicToneMapping,
  Color,
  DirectionalLight,
  Fog,
  HemisphereLight,
  PCFSoftShadowMap,
  PerspectiveCamera,
  Scene,
  sRGBEncoding,
  Vector3,
  WebGLRenderer,
} from "three";
import { steadySpot, type Input, type PlaceId, type World3dEvent, type World3dState } from "../rules";
import { getPlace } from "../rules/places";
import { aimAtStage, onStage, staged } from "./arena";
import { createArrow } from "./arrow";
import { createBattlePanel } from "./battle";
import { drawBlobs } from "./blobs";
import { drawBursts } from "./bursts";
import { drawBushes } from "./bushes";
import { drawCarried } from "./carried";
import { drawDrops } from "./drops";
import { createFairStatus } from "./fairStatus";
import { drawFoes } from "./foes";
import type { Progress } from "../../world/progress";
import { drawBall } from "./ball";
import { drawFloats } from "./floats";
import { createHud } from "./hud";
import { drawLeo } from "./leo";
import { color } from "./make";
import { drawPeople, type PeopleView } from "./people";
import { drawPlace } from "./places";
import { drawSophie } from "./sophie";
import { drawRipples } from "./ripples";
import { createBitePanel } from "./bite";
import { createStatus } from "./status";
import { drawStones } from "./stones";
import type { Frame, Layer, PlaceView } from "./types";

/** How far around the camera's target shadows are drawn. */
const SHADOW_REACH = 15;
/** The furthest the camera goes to the north of Leo for the King Cobra. */
const MOST_ROOM = 2.6;
/** And how much further back it stands. */
const COBRA_BACK = 0.25;

export interface SceneView {
  /** Fit the picture to the canvas's size on the page. */
  resize(): void;
  /** Draw the state, `seconds` after the last time. */
  draw(state: World3dState, events: readonly World3dEvent[], seconds: number): void;
}

/** A place with what every place has: stones, bushes and people. */
interface Shown extends PlaceView {
  readonly stones: ReturnType<typeof drawStones>;
  readonly bushes: ReturnType<typeof drawBushes>;
  readonly people: PeopleView;
}

/** Get everything ready to draw on a canvas, with words over it in `stage`.
 *  Throws if the device has no WebGL. With `calm`, nothing sways and the
 *  camera doesn't drift. `press` is for buttons over the picture: it plays
 *  as if the player had pressed one of the game's own. */
export function createSceneView(
  canvas: HTMLCanvasElement,
  stage: HTMLElement,
  calm: boolean,
  progress: () => Progress,
  press: (input: Partial<Input>) => void,
): SceneView {
  const renderer = new WebGLRenderer({ canvas, antialias: true });
  renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = PCFSoftShadowMap;
  renderer.outputEncoding = sRGBEncoding;
  renderer.toneMapping = ACESFilmicToneMapping;
  renderer.toneMappingExposure = 0.92;

  const scene = new Scene();
  const fog = new Fog(0);
  scene.fog = fog;
  scene.add(new HemisphereLight(color("#d6ecff"), color("#2f4520"), 0.6));
  const sun = new DirectionalLight(color("#ffe9c4"), 1.75);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -SHADOW_REACH, right: SHADOW_REACH, top: SHADOW_REACH, bottom: -SHADOW_REACH, near: 1, far: 60 });
  sun.shadow.bias = -0.0005;
  sun.shadow.normalBias = 0.03;
  scene.add(sun, sun.target);
  const camera = new PerspectiveCamera(38, 1, 0.1, 90);

  /** Drawn in every place, in this order. */
  const layers: readonly Layer[] = [drawLeo(), drawSophie(), drawBall(), drawFloats(), drawFoes(), drawBlobs(), drawDrops(), drawCarried(), drawRipples(), drawBursts()];
  scene.add(...layers.map((l) => l.group));
  const overlays = [createArrow(stage), createHud(stage), createStatus(stage, press), createFairStatus(stage), createBitePanel(stage, press), createBattlePanel(stage, press)];

  const places = new Map<PlaceId, Shown>();
  let shown: Shown | undefined;
  const show = ({ place }: World3dState) => {
    if (shown) {
      shown.group.visible = false;
      shown.people.hush();
    }
    let next = places.get(place.id);
    if (!next) {
      const view = drawPlace(place);
      next = { ...view, stones: drawStones(place, view.height), bushes: drawBushes(getPlace(place.id), view.height), people: drawPeople(place, view.height, stage) };
      view.group.add(next.stones.group, next.bushes.mesh, next.people.group);
      scene.add(view.group);
      places.set(place.id, next);
    }
    next.group.visible = true;
    shown = next;
    scene.background = new Color(next.haze);
    fog.color.copy(color(next.haze));
    // A room is seen whole, so nothing fades there.
    fog.near = place.camera ? 40 : 15;
    fog.far = place.camera ? 80 : 30;
    return next;
  };

  /** The King Cobra is so tall that to the north of Leo his head would be
   *  under the words at the top. As he rises, from 0 to 1, the camera stands
   *  back and looks a little to the north. */
  const cobraIn = ({ here: { foes } }: World3dState) => foes.find((f) => f.kind === "cobra");
  const risen = (state: World3dState) => Math.max(0, 1 + (cobraIn(state)?.height ?? -3) / 3);
  const roomAbove = (state: World3dState) =>
    Math.max(0, Math.min(MOST_ROOM, (state.leo.z - (cobraIn(state)?.z ?? state.leo.z)) * 0.7)) * risen(state);
  let standBack = 0;

  /** What the camera looks at: Leo, but not past the edge of the map, or the
   *  middle of the room he is in. */
  const goal = (state: World3dState) => {
    const { map, camera, roam } = state.place;
    const leo = calm ? steadySpot(state) : state.leo;
    return camera
      ? new Vector3(near(camera.x, leo.x, roam?.x), 0, near(camera.z, leo.z - 1.6, roam?.z))
      : new Vector3(Math.max(4, Math.min(map.width - 4, leo.x)), 0, Math.max(5, Math.min(map.depth - 2, leo.z - roomAbove(state))));
  };
  const near = (home: number, wanted: number, reach = 0) => Math.max(home - reach, Math.min(home + reach, wanted));
  const target = new Vector3();
  let shownPlace: PlaceId | undefined;
  let time = 0;

  return {
    resize() {
      const { clientWidth: width, clientHeight: height } = canvas;
      if (!width || !height) return;
      renderer.setSize(width, height, false);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
    },
    draw(world, events, seconds) {
      const state = staged(world, calm);
      time += seconds;
      const arrived = shownPlace !== state.place.id;
      const place = arrived || !shown ? show(state) : shown;
      shownPlace = state.place.id;
      target.lerp(goal(state), calm || arrived ? 1 : Math.min(1, seconds * 5));
      // Rooms are 12 squares wide: on a narrow screen, stand further back.
      standBack += (risen(state) - standBack) * (calm || arrived ? 1 : Math.min(1, seconds * 5));
      const back = state.place.camera ? Math.max(1, 1.35 / camera.aspect) : 1 + COBRA_BACK * standBack;
      camera.position.set(target.x, 9.2 * back, target.z + 9.4 * back);
      camera.lookAt(target.x, 0.3, target.z - 0.6);
      camera.updateMatrixWorld();
      const battling = onStage(state, calm);
      if (battling) aimAtStage(camera);
      // In a battle the sun is behind the camera, so it is on their faces.
      sun.position.set(target.x + (battling ? -4 : 8), 16, target.z + (battling ? 12 : 5));
      sun.target.position.copy(target);

      const frame: Frame = { state, events, seconds, time, calm, height: place.height, camera, progress: progress() };
      place.animate?.(frame);
      place.stones.animate(frame);
      place.bushes.animate(frame);
      place.people.animate(frame);
      for (const layer of layers) layer.draw(frame);
      for (const overlay of overlays) overlay.draw(frame);
      renderer.render(scene, camera);
    },
  };
}
