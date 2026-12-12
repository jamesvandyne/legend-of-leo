// The village's gear shop: a tab for each kind of gear, with every piece to
// try on, trade kanji coins for, and choose for Leo to use.

import { inline, stacked, type Bilingual } from "../text";
import { gearNames, strings } from "../text/strings";
import { coinsLeft, GEAR_KINDS, LOOKS, owns, priceOf, type Gear, type GearKind, type Piece } from "../world/gear";
import { leoSvg, pieceSvg } from "./leo";
import { plain } from "./marks";

const COIN = `<svg class="coin" viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="9" fill="#e0a520" stroke="#8a5a10" stroke-width="1.5"/><circle cx="10" cy="10" r="6.2" fill="#ffd95a"/><path d="M6.5 8V6.6H13.5V8M7.8 9.2H12L10 10.6V14L8.8 13.5M6.4 11.4H13.6" fill="none" stroke="#8a5a10" stroke-width="1.1"/></svg>`;

export interface ShopView {
  /** Open the shop on the hats, given the gear and the coins earned so far. */
  render(gear: Gear, earned: number): void;
}

/** Each returns the gear as it is afterwards. */
export interface ShopActions {
  trade(piece: Piece): Gear;
  use(piece: Piece): Gear;
}

export function createShopView(el: HTMLElement, actions: ShopActions): ShopView {
  let gear: Gear;
  let earned = 0;
  /** The piece Leo is trying on: what he uses, until another is picked. */
  let picked: Piece;
  /** Whether the picked piece was traded for just now. */
  let justTraded = false;

  // The parts stay put and only their contents change, so keyboard focus is
  // kept and screen readers hear the message.
  el.innerHTML =
    `<div class="counter"><div class="fitting" aria-hidden="true"></div><div class="deal">` +
    `<p class="purse"></p><p class="piece" aria-live="polite"></p><button class="b go"></button></div></div>` +
    `<div class="tabs"></div><div class="tiles wares"></div><p class="coin-help"><small>${inline(strings.coinHelp)}</small></p>`;
  const part = (cls: string) => el.querySelector<HTMLElement>(`.${cls}`)!;
  const go = part("go");

  function button(parent: HTMLElement, cls: string, onPress: () => void): HTMLButtonElement {
    const b = document.createElement("button");
    b.className = cls;
    b.onclick = onPress;
    parent.append(b);
    return b;
  }

  const tabs = GEAR_KINDS.map((kind) => {
    const tab = button(part("tabs"), "b", () => openKind(kind));
    tab.innerHTML = stacked(strings[kind]);
    return { kind, tab };
  });
  const tiles = LOOKS.map(({ id }) => ({
    look: id,
    tile: button(part("wares"), "tile", () => pick({ kind: picked.kind, look: id })),
  }));

  go.onclick = () => {
    if (go.getAttribute("aria-disabled") === "true") return;
    if (owns(gear, picked)) {
      gear = actions.use(picked);
      justTraded = false;
    } else {
      gear = actions.trade(picked);
      justTraded = owns(gear, picked);
    }
    draw();
  };

  function pick(piece: Piece) {
    picked = piece;
    justTraded = false;
    draw();
  }

  /** Show a kind's pieces, starting from the one Leo uses. */
  function openKind(kind: GearKind) {
    pick({ kind, look: gear.using[kind] });
  }

  function draw() {
    const { kind, look } = picked;
    const coins = coinsLeft(gear, earned);
    part("fitting").innerHTML = leoSvg({ ...gear.using, [kind]: look });
    part("purse").innerHTML = `${COIN}<span>${stacked(strings.coins(coins))}</span>`;
    for (const t of tabs) t.tab.setAttribute("aria-pressed", String(t.kind === kind));

    for (const t of tiles) {
      const piece: Piece = { kind, look: t.look };
      const own = owns(gear, piece);
      const inUse = gear.using[kind] === t.look;
      const state: Bilingual = inUse ? strings.inUse : own ? strings.owned : strings.price(priceOf(piece));
      t.tile.className = `tile${inUse ? " done" : own ? " found" : ""}`;
      t.tile.innerHTML =
        pieceSvg(piece) + `<span class="tag">${own ? stacked(state) : `${COIN}${priceOf(piece)}`}</span>`;
      t.tile.setAttribute("aria-pressed", String(t.look === look));
      t.tile.setAttribute("aria-label", plain(gearNames[t.look][kind], state));
    }

    const own = owns(gear, picked);
    const inUse = gear.using[kind] === look;
    const price = priceOf(picked);
    const short = own ? 0 : price - coins;
    const note = short > 0 ? strings.coinsShort(short) : justTraded ? strings.tradeDone : null;
    part("piece").innerHTML = `<b>${stacked(gearNames[look][kind])}</b>${note ? `<span>${stacked(note)}</span>` : ""}`;
    go.innerHTML = inline(inUse ? strings.using : own ? strings.useIt : strings.tradeFor(price));
    // Not `disabled`, so it keeps keyboard focus after a press.
    go.setAttribute("aria-disabled", String(inUse || short > 0));
  }

  return {
    render(nextGear, nextEarned) {
      gear = nextGear;
      earned = nextEarned;
      openKind("hat");
      tabs[0].tab.focus();
    },
  };
}
