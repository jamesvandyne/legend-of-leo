// The red ball.

import { Group, Mesh, SphereGeometry, TorusGeometry } from "three";
import { BALL_RADIUS } from "../rules/ball";
import { material, part } from "./make";
import type { Layer } from "./types";

/** How big it is in the dog's mouth. */
const IN_MOUTH = 0.55;

export function drawBall(): Layer {
  const group = new Group();
  const ball = part(group, new SphereGeometry(BALL_RADIUS, 16, 12), material("#e74c3c", { roughness: 0.4 }), 0, 0, 0);
  const stripe = new Mesh(new TorusGeometry(BALL_RADIUS, 0.03, 6, 20), material("#ffffff", { roughness: 0.4 }));
  ball.add(stripe);
  // Drawn after Leo, so his gold shape doesn't show through it over his head.
  ball.renderOrder = stripe.renderOrder = 6;
  return {
    group,
    draw({ state: { ball: now, leo }, seconds, height }) {
      group.visible = now !== null;
      if (!now) return;
      // In Leo's hands it is where he is drawn, without lagging behind.
      const { x, z } = now.state === "held" ? leo : now;
      group.position.set(x, height(x, z) + now.height + BALL_RADIUS, z);
      group.scale.setScalar(now.state === "fetched" ? IN_MOUTH : 1);
      ball.rotation.x += now.speed.z * seconds * 5;
      ball.rotation.z -= now.speed.x * seconds * 5;
    },
  };
}
