// Leo's gear: the hats, clothes, swords and shields he trades kanji coins
// for at the village shop, and which ones he uses. Gear is only for looks.
//
// Each mastered kanji is worth one coin. Coins are worked out (mastered kanji
// minus the price of what he owns), never saved, so trading takes nothing
// away from the Kanji Book.

/** The kinds of gear. Leo always uses one of each, in any mix. */
export const GEAR_KINDS = ["hat", "clothes", "sword", "shield"] as const;
export type GearKind = (typeof GEAR_KINDS)[number];

/** The looks gear comes in, cheapest first, with the price in coins of each
 *  of its four pieces. The plain look is what Leo starts with. */
export const LOOKS = [
  { id: "plain", price: 0 },
  { id: "acorn", price: 2 },
  { id: "knight", price: 3 },
  { id: "ninja", price: 4 },
  { id: "captain", price: 5 },
  { id: "snow", price: 6 },
  { id: "dragon", price: 8 },
  { id: "samurai", price: 10 },
  { id: "wizard", price: 12 },
  { id: "brush", price: 15 },
  { id: "lion", price: 25 },
] as const;
export type LookId = (typeof LOOKS)[number]["id"];

/** One piece of gear: a kind in a look, such as the ninja's hat. */
export interface Piece {
  readonly kind: GearKind;
  readonly look: LookId;
}

/** The look of each kind Leo is using. */
export type Outfit = Readonly<Record<GearKind, LookId>>;

export interface Gear {
  /** The looks traded for, by kind. The plain ones are always his, so they
   *  are not listed. */
  readonly owned: Readonly<Record<GearKind, readonly LookId[]>>;
  readonly using: Outfit;
}

export const PLAIN_OUTFIT: Outfit = { hat: "plain", clothes: "plain", sword: "plain", shield: "plain" };

export const STARTING_GEAR: Gear = {
  owned: { hat: [], clothes: [], sword: [], shield: [] },
  using: PLAIN_OUTFIT,
};

export function priceOf(piece: Piece): number {
  return LOOKS.find((l) => l.id === piece.look)!.price;
}

export function owns(gear: Gear, { kind, look }: Piece): boolean {
  return look === "plain" || gear.owned[kind].includes(look);
}

/** The coins left to trade, given how many kanji are mastered. */
export function coinsLeft(gear: Gear, mastered: number): number {
  const spent = GEAR_KINDS.reduce(
    (sum, kind) => sum + gear.owned[kind].reduce((s, look) => s + priceOf({ kind, look }), 0),
    0,
  );
  return Math.max(0, mastered - spent);
}

/** Gear after trading coins for a piece. The same gear if it is already his
 *  or costs too much. Leo doesn't put it on until he chooses to. */
export function trade(gear: Gear, piece: Piece, mastered: number): Gear {
  if (owns(gear, piece) || priceOf(piece) > coinsLeft(gear, mastered)) return gear;
  const { kind, look } = piece;
  return { ...gear, owned: { ...gear.owned, [kind]: [...gear.owned[kind], look] } };
}

/** Gear with Leo using a piece he owns. The same gear if he doesn't own it. */
export function usePiece(gear: Gear, piece: Piece): Gear {
  if (!owns(gear, piece) || gear.using[piece.kind] === piece.look) return gear;
  return { ...gear, using: { ...gear.using, [piece.kind]: piece.look } };
}

/** Saved gear, or null if it isn't gear at all. Looks the game no longer has
 *  are dropped, and Leo goes back to the plain piece where he was using one. */
export function parseGear(saved: unknown): Gear | null {
  if (!isObject(saved) || !isObject(saved.owned) || !isObject(saved.using)) return null;
  const owned = { ...STARTING_GEAR.owned } as Record<GearKind, LookId[]>;
  const using = { ...PLAIN_OUTFIT } as Record<GearKind, LookId>;
  for (const kind of GEAR_KINDS) {
    const looks = saved.owned[kind];
    if (!Array.isArray(looks)) return null;
    owned[kind] = LOOKS.map((l) => l.id).filter((id) => id !== "plain" && looks.includes(id));
    const used = owned[kind].find((id) => id === saved.using[kind]);
    if (used) using[kind] = used;
  }
  return { owned, using };
}

function isObject(v: unknown): v is Record<string, any> {
  return typeof v === "object" && v !== null && !Array.isArray(v);
}
