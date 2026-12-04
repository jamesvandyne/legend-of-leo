// Draws a region of the world map: a path of room nodes ending in the boss.

import { inline, toPlain, type Bilingual } from "../text";
import { regionText, strings } from "../text/strings";
import { bossStatus, roomStatuses, type Region, type RoomStatus } from "../world";

const plain = (...parts: Bilingual[]) =>
  parts.map((b) => `${toPlain(b.en)} / ${toPlain(b.ja)}`).join(", ");

const MARK: Record<RoomStatus, string> = { cleared: "✅", open: "", locked: "🔒" };

export interface MapView {
  render(region: Region, cleared: readonly string[]): void;
}

export function createMapView(
  { heading, list }: { heading: HTMLElement; list: HTMLElement },
  onPick: (region: Region, roomId: string) => void,
): MapView {
  function node(label: string, caption: string, ariaLabel: string, cls: string, enabled: boolean, mark: string) {
    const li = document.createElement("li");
    const b = document.createElement("button");
    b.className = `node ${cls}`;
    b.disabled = !enabled;
    b.innerHTML = `${label}${mark ? `<span class="mark" aria-hidden="true">${mark}</span>` : ""}`;
    b.setAttribute("aria-label", ariaLabel);
    li.append(b);
    li.insertAdjacentHTML("beforeend", `<span>${caption}</span>`);
    list.append(li);
    return b;
  }

  return {
    render(region, cleared) {
      heading.innerHTML = inline(regionText(region.id).name);
      list.innerHTML = "";
      const statuses = roomStatuses(region, cleared);
      region.rooms.forEach((room, i) => {
        const status = statuses[i];
        const subject = room.subject === "kanji" ? strings.modeKanji : strings.modeMath;
        const extra = status === "open" ? [] : [strings[status]];
        const b = node(
          String(i + 1),
          inline(subject),
          plain(strings.room(i + 1), subject, ...extra),
          status,
          status !== "locked",
          MARK[status],
        );
        b.onclick = () => onPick(region, room.id);
      });
      const boss = bossStatus(region, cleared);
      const note = { open: [], cleared: [strings.cleared], comingSoon: [strings.comingSoon], locked: [strings.locked] }[boss];
      const playable = boss === "open" || boss === "cleared";
      const b = node(
        "👑",
        inline(strings.boss),
        plain(strings.boss, ...note),
        playable ? boss : "locked",
        playable,
        boss === "cleared" ? MARK.cleared : boss === "open" ? "" : MARK.locked,
      );
      b.onclick = () => onPick(region, region.boss.id);
    },
  };
}
