import { describe, expect, it } from "vitest";
import { allReachable, bossConfig, burningTwist, deepWaterTwist, sizeOf } from "../../src/game";
import { fightLantern, finalBoss, finalPhase, finalPhases, forest, ice, phaseEnds, phaseStartHp, phaseTwist, sea, volcano } from "../../src/world";

const config = { ...bossConfig, bossHp: finalBoss.hp };
const squares = sizeOf(config.board);

describe("the Ink King's phases", () => {
  it("goes forest, volcano, sea, ice, two hits each", () => {
    expect(finalPhases).toEqual([forest, volcano, sea, ice]);
    // Hits left before each hit lands: 8 at the start, 1 before the last.
    const byHitsLeft = [8, 7, 6, 5, 4, 3, 2, 1].map((hp) => finalPhase(hp).id);
    expect(byHitsLeft).toEqual(["forest", "forest", "volcano", "volcano", "sea", "sea", "ice", "ice"]);
  });

  it("changes phase after the 2nd, 4th and 6th hits, not the others", () => {
    const changes = [7, 6, 5, 4, 3, 2, 1].filter((hp) => finalPhase(hp) !== finalPhase(hp + 1));
    expect(changes).toEqual([6, 4, 2]);
  });

  it("stays in the last phase when he is beaten", () => {
    expect(finalPhase(0)).toBe(ice);
  });

  it("starts a continued fight at a phase's first hit, the earlier hits done", () => {
    expect(finalPhases.map(phaseStartHp)).toEqual([8, 6, 4, 2]);
    for (const phase of finalPhases) expect(finalPhase(phaseStartHp(phase))).toBe(phase);
  });

  it("has no start for a region that is not one of his phases", () => {
    const elsewhere = { ...forest, id: "elsewhere" };
    expect(() => phaseStartHp(elsewhere)).toThrow();
  });
});

describe("the fight's lantern", () => {
  const litPanes = (hpLeft: number) => fightLantern(hpLeft).filter((p) => p.lit).length;

  it("finishes a phase after hits 2, 4, 6 and 8", () => {
    expect(phaseEnds()).toEqual([6, 4, 2, 0]);
  });

  it("has a pane for each phase, in order, all dark at the start of a full run", () => {
    expect(fightLantern(8).map((p) => p.phase)).toEqual(finalPhases);
    expect(litPanes(8)).toBe(0);
  });

  it("lights a pane as each phase is finished", () => {
    expect([8, 7, 6, 5, 4, 3, 2, 1, 0].map(litPanes)).toEqual([0, 0, 1, 1, 2, 2, 3, 3, 4]);
    expect(fightLantern(4).map((p) => p.lit)).toEqual([true, true, false, false]);
  });

  it("starts a continued run with the finished phases lit", () => {
    expect(finalPhases.map((phase) => litPanes(phaseStartHp(phase)))).toEqual([0, 1, 2, 3]);
  });
});

describe("phaseTwist", () => {
  // Mid-fight, away from the start squares.
  const state = { config, player: 14, monster: 3 };

  it("has no twist in the forest phase", () => {
    expect(phaseTwist(forest, state, Math.random)).toEqual({ burn: null, water: null, ice: null });
  });

  it("burns answers in the volcano phase", () => {
    expect(phaseTwist(volcano, state, Math.random)).toEqual({ burn: burningTwist, water: null, ice: null });
  });

  it("puts the boss room's deep water anywhere but under Leo or the monster", () => {
    for (let i = 0; i < 200; i++) {
      const twist = phaseTwist(sea, state, Math.random);
      expect(twist.burn).toBeNull();
      expect(twist.ice).toBeNull();
      expect(twist.water!.wadeMs).toBe(deepWaterTwist.wadeMs);
      expect(twist.water!.cells).toHaveLength(config.twistSquares.deepWater);
      expect(twist.water!.cells).not.toContain(state.player);
      expect(twist.water!.cells).not.toContain(state.monster);
    }
  });

  it("puts the boss room's ice anywhere but under Leo or the monster, every square reachable from Leo", () => {
    for (let i = 0; i < 200; i++) {
      const cells = phaseTwist(ice, state, Math.random).ice!;
      expect(cells).toHaveLength(config.twistSquares.ice);
      expect(cells).not.toContain(state.player);
      expect(cells).not.toContain(state.monster);
      expect(allReachable(config.board, cells, state.player)).toBe(true);
      expect(new Set(cells).size).toBe(cells.length);
      expect(cells.every((c) => c >= 0 && c < squares)).toBe(true);
    }
  });
});
