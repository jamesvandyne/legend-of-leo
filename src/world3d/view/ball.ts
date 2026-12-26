// The red ball.

import { Group, Mesh, SphereGeometry, TorusGeometry } from "three";
import { BALL_RADIUS } from "../rules/ball";
import { material, part } from "./make";
import type { Layer } from "./types";

/** How big it is in the dog's mouth. */
const IN_MOUTH = 0.55;
const MOUTH = { ahead: 0.5, height: 0.42 };

export function drawBall(): Layer {
  const group = new Group();
  const ball = part(group, new SphereGeometry(BALL_RADIUS, 16, 12), material("#e74c3c", { roughness: 0.4 }), 0, 0, 0);
  const stripe = new Mesh(new TorusGeometry(BALL_RADIUS, 0.03, 6, 20), material("#ffffff", { roughness: 0.4 }));
  ball.add(stripe);
  // Drawn after Leo, so his gold shape doesn't show through it over his head.
  ball.renderOrder = stripe.renderOrder = 6;
  return {
    group,
    draw({ state: { ball: now, leo, sophie }, seconds, height }) {
      group.visible = now !== null;
      if (!now) return;
      const inMouth = now.state === "fetched";
      // In Leo's hands it is where he is drawn, without lagging behind.
      const { x, z } = now.state === "held" ? leo : inMouth ? { x: sophie.x + Math.sin(sophie.face) * MOUTH.ahead, z: sophie.z + Math.cos(sophie.face) * MOUTH.ahead } : now;
      group.position.set(x, height(x, z) + (inMouth ? MOUTH.height + sophie.height : now.height + BALL_RADIUS), z);
      group.scale.setScalar(inMouth ? IN_MOUTH : 1);
      ball.rotation.x += now.speed.z * seconds * 5;
      ball.rotation.z -= now.speed.x * seconds * 5;
    },
  };
}
