// The effect each arcade game makes for what happens in it.

import type { CueName } from "../sound/cues";
import type { ClawEvent } from "./claw/rules";
import type { HockeyEvent } from "./hockey/rules";
import type { PaddleEvent } from "./paddle/rules";

export function paddleCue(event: PaddleEvent): CueName {
  switch (event.type) {
    case "served":
      return "paddleServe";
    case "bounced":
      return "paddleWall";
    case "hit":
      return event.side === 0 ? "paddleHit" : "paddleHitRight";
    case "point":
      return event.side === 0 ? "paddlePoint" : "paddleMiss";
    case "over":
      return event.winner === 0 ? "gameWon" : "lost";
  }
}

export function clawCue(event: ClawEvent): CueName {
  switch (event.type) {
    case "dropped":
      return "clawDrops";
    case "gripped":
      return "clawGrabs";
    case "missed":
    case "slipped":
      return "clawSlips";
    case "won":
      return "clawPrize";
  }
}

export function hockeyCue(event: HockeyEvent): CueName {
  switch (event.type) {
    case "wall":
      return "hockeyWall";
    case "hit":
      return "hockeyHit";
    case "goal":
      return event.side === 0 ? "hockeyGoal" : "hockeyGoalAgainst";
    case "over":
      return event.winner === 0 ? "gameWon" : "lost";
  }
}
