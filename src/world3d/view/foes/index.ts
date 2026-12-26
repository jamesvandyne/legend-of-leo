// The monsters. Each kind has its look in a file of its own.

import { Color, Group } from "three";
import type { Foe, FoeKind } from "../../rules";
import { keeper } from "../keep";
import type { Layer } from "../types";
import { drawCactling } from "./cactling";
import { drawCobra } from "./cobra";
import { drawDokka } from "./dokka";
import { drawScorpion } from "./scorpion";
import { drawSlime } from "./slime";
import { drawSlimeKing } from "./slimeKing";
import { drawThornling } from "./thornling";
import type { FoeLook } from "./types";

const LOOKS: Readonly<Record<FoeKind, () => FoeLook>> = {
  slime: drawSlime,
  thornling: drawThornling,
  dokka: drawDokka,
  slimeKing: drawSlimeKing,
  scorpion: drawScorpion,
  cactling: drawCactling,
  sandSlime: () => drawSlime("#e0b45a", "#4a320a", "#b07a2a"),
  cobra: drawCobra,
};
const WHITE = new Color("#ffffff");

export function drawFoes(): Layer {
  const group = new Group();
  const keep = keeper(
    group,
    (foe: Foe) => foe.kind,
    (kind) => {
      const look = LOOKS[kind]();
      return { ...look, glows: look.skins.map((s) => s.emissive.clone()) };
    },
  );
  return {
    group,
    draw(frame) {
      const { state, height, calm } = frame;
      keep(state.here.foes, (look, foe) => {
        look.group.position.set(foe.x, height(foe.x, foe.z) + foe.height, foe.z);
        look.group.rotation.set(0, foe.face, 0);
        look.pose(foe, frame);
        const white = foe.hurt > 0 && (calm || Math.floor(foe.hurt * 30) % 2 === 1);
        look.skins.forEach((skin, i) => skin.emissive.copy(white ? WHITE : look.glows[i]));
      });
    },
  };
}
