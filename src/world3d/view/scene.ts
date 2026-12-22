// The 3D world on a canvas: the light, the camera, the place and Leo.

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
import type { World3dEvent, World3dState } from "../rules";
import { drawForest } from "./forest";
import { groundHeight } from "./land";
import { drawLeo } from "./leo";
import { color } from "./make";

const HAZE = "#a8c9a0";
/** How far around the camera's target shadows are drawn. */
const SHADOW_REACH = 15;

export interface SceneView {
  /** Fit the picture to the canvas's size on the page. */
  resize(): void;
  /** Draw the state, `seconds` after the last time. */
  draw(state: World3dState, events: readonly World3dEvent[], seconds: number): void;
}

/** Get everything ready to draw on a canvas. Throws if the device has no
 *  WebGL. With `calm`, nothing sways and the camera doesn't drift. */
export function createSceneView(canvas: HTMLCanvasElement, first: World3dState, calm: boolean): SceneView {
  const renderer = new WebGLRenderer({ canvas, antialias: true });
  renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = PCFSoftShadowMap;
  renderer.outputEncoding = sRGBEncoding;
  renderer.toneMapping = ACESFilmicToneMapping;
  renderer.toneMappingExposure = 0.92;

  const scene = new Scene();
  scene.background = new Color(HAZE);
  scene.fog = new Fog(color(HAZE).getHex(), 15, 30);
  scene.add(new HemisphereLight(color("#d6ecff"), color("#2f4520"), 0.6));
  const sun = new DirectionalLight(color("#ffe9c4"), 1.75);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -SHADOW_REACH, right: SHADOW_REACH, top: SHADOW_REACH, bottom: -SHADOW_REACH, near: 1, far: 60 });
  sun.shadow.bias = -0.0005;
  sun.shadow.normalBias = 0.03;
  scene.add(sun, sun.target);

  const { map } = first;
  const forest = drawForest(map);
  const leo = drawLeo();
  scene.add(forest.group, leo.group);

  const camera = new PerspectiveCamera(38, 1, 0.1, 90);
  /** What the camera looks at: Leo, but not past the edge of the map. */
  const goal = ({ leo: { x, z } }: World3dState) =>
    new Vector3(Math.max(4, Math.min(map.width - 4, x)), 0, Math.max(5, Math.min(map.depth - 2, z)));
  const target = goal(first);
  let time = 0;

  return {
    resize() {
      const { clientWidth: width, clientHeight: height } = canvas;
      if (!width || !height) return;
      renderer.setSize(width, height, false);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
    },
    draw(state, events, seconds) {
      time += seconds;
      if (events.some((e) => e.type === "landed")) leo.land();
      leo.pose(state.leo, groundHeight(map, state.leo.x, state.leo.z), seconds);
      if (!calm) forest.animate(time);
      target.lerp(goal(state), calm ? 1 : Math.min(1, seconds * 5));
      camera.position.set(target.x, 9.2, target.z + 9.4);
      camera.lookAt(target.x, 0.3, target.z - 0.6);
      sun.position.set(target.x + 8, 16, target.z + 5);
      sun.target.position.copy(target);
      renderer.render(scene, camera);
    },
  };
}
