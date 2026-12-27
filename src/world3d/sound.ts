// What the 3D world sounds like: which effect each event makes, and which
// tune plays. Pure, like cuesFor() in src/sound: the synth makes the sound.

import type { Cue, CueName } from "../sound/cues";
import type { TrackName, Tune } from "../sound/music";
import { bossOf, type FoeKind, type PlaceId, type World3dEvent, type World3dState } from "./rules";
import { PILED_CANS } from "./rules/cans";
import type { FoeDeed } from "./rules/foes";

/** The desert's boss has a tune of his own, until Leo is out of hearts. */
const cobraIsHere = (world: World3dState) => !world.lost && bossOf(world)?.kind === "cobra";

/** Until it is won or he is away, so the end is quiet for its own sound. */
const isBattling = ({ battle }: World3dState) => battle !== null && battle.phase !== "won" && battle.phase !== "fled";

type EventType = World3dEvent["type"];
type CueFor<T extends EventType> = CueName | ((event: Extract<World3dEvent, { type: T }>) => Cue | null);

/** What monsters are heard to do. */
const DEEDS: Partial<Record<FoeKind, Partial<Record<FoeDeed, CueName>>>> = {
  dokka: { winds: "dokkaShakes", charges: "dokkaCharges", bonks: "dokkaBumps" },
  slimeKing: { spits: "kingSpits", jumps: "kingJumps", lands: "kingStomps" },
  cobra: { hisses: "cobraHisses", strikes: "cobraStrikes" },
};

/** The effect for each event, by name, or worked out from the event. An
 *  event not listed is silent. The names are in src/sound/effects3d.ts. */
const CUES: { readonly [T in EventType]?: CueFor<T> } = {
  jumped: "jump",
  landed: "land",
  arrived: (e) => ({ name: e.by }),
  hurt: "hurt3d",
  healed: (e) => (e.inBed ? { name: "sleepHeart", level: e.inBed } : { name: "heart" }),
  lost: "lost",
  barked: "bark",
  swung: "sword",
  foeHit: "hit",
  foeBeaten: "foeBeaten",
  foeDid: (e) => {
    const name = DEEDS[e.kind]?.[e.did];
    return name ? { name } : null;
  },
  bossArrived: (e) => ({ name: e.kind === "cobra" ? "cobraComes" : "kingComes" }),
  bossBeaten: "bossBeaten",
  cleared: "allBeaten",
  gem: "gem",
  clang: "clang",
  splat: "slimeSplat",
  bushCut: "bushCut",
  pickedUp: "pickUp",
  threw: "throw",
  rockBroke: "rockBreaks",
  rockLanded: "rockLands",
  splash: "rockSplash",
  swam: (e) => ({ name: e.in ? "intoWater" : "outOfWater" }),
  ballTaken: "pickUp",
  ballThrown: "throw",
  ballBounced: "ballBounces",
  ballFetched: "bark",
  gotOn: "ride",
  whee: "whee",
  greeted: (e) => ({ name: e.person.family ? "helloFamily" : "hello" }),
  rested: "rested",
  ate: "cookie",
  pricked: "cactus",
  mounted: "camelRide",
  dismounted: "camelOff",
  weedBumped: "tumbleweed",
  asked: "cobraAsks",
  answered: (e) => ({ name: e.right ? "clang" : "cobraBites" }),
  battleBegan: "battleBegins",
  battleAsked: "battleAsks",
  battleMissed: "battleMisses",
  battleWon: "battleWon",
  battleFled: "battleFled",
  fairStarted: (e) => ({ name: e.game === "whack" ? "whackStart" : "cansStart" }),
  fairOver: ({ result }) => ({ name: result.game === "whack" ? "whackOver" : result.down === PILED_CANS.length ? "cansAllDown" : "cansLeft" }),
  slimeUp: (e) => ({ name: e.gold ? "goldSlimePops" : "slimePops" }),
  slimeWhacked: (e) => ({ name: e.gold ? "goldSlimeWhacked" : "slimeWhacked" }),
  tossed: "throw",
  canHit: "canHit",
  canFell: "canFalls",
};

/** The effects for what just happened. The same one twice at once is only
 *  louder, so each is played once. */
export function cuesFor3d(events: readonly World3dEvent[]): Cue[] {
  const cues: Cue[] = [];
  for (const event of events) {
    const pick = CUES[event.type] as CueFor<EventType> | undefined;
    if (!pick) continue;
    const cue = typeof pick === "string" ? { name: pick } : pick(event as never);
    if (cue && !cues.some((c) => c.name === cue.name)) cues.push(cue);
  }
  return cues;
}

/** Each place's tune. */
const TRACKS: Readonly<Record<PlaceId, TrackName>> = {
  forest: "forest3d",
  town: "town3d",
  home: "town3d",
  bakery: "town3d",
  workshop: "town3d",
  school: "town3d",
  toys: "town3d",
  cafe: "city3d",
  city: "city3d",
  lobby: "city3d",
  suite: "city3d",
  arcade: "forest3d",
  desert: "desert3d",
  // A battle keeps the tune of where Leo is.
  glade: "forest3d",
  dunes: "desert3d",
};
/** Where there are monsters, a battle track is kept ready. */
const WILD: readonly PlaceId[] = ["forest", "desert"];

/** The music for this moment. */
export function tuneFor(world: World3dState): Tune {
  if (cobraIsHere(world)) return { track: "cobra3d" };
  const track = TRACKS[world.place.id];
  return WILD.includes(world.place.id) ? { track, battle: "battle3d", danger: isBattling(world) ? 1 : world.danger } : { track };
}
