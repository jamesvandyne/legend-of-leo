// Draws a region of the world map: a path of room nodes ending in the boss.

import { inline } from "../text";
import { regionText, strings } from "../text/strings";
import { bossStatus, roomStatuses, type Region } from "../world";
import { markHtml, NOTE, plain, type MapStatus } from "./marks";

export interface MapView {
  render(region: Region, cleared: readonly string[]): void;
}

export function createMapView(
  { heading, list }: { heading: HTMLElement; list: HTMLElement },
  onPick: (region: Region, roomId: string) => void,
): MapView {
  function node(label: string, caption: string, ariaLabel: string, cls: string, enabled: boolean, status: MapStatus) {
    const li = document.createElement("li");
    const b = document.createElement("button");
    b.className = `node ${cls}`;
    b.disabled = !enabled;
    b.innerHTML = `${label}${markHtml(status)}`;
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
        const b = node(
          String(i + 1),
          inline(subject),
          plain(strings.room(i + 1), subject, ...NOTE[status]),
          status,
          status !== "locked",
          status,
        );
        b.onclick = () => onPick(region, room.id);
      });
      const boss = bossStatus(region, cleared);
      const playable = boss === "open" || boss === "cleared";
      const b = node(
        "👑",
        inline(strings.boss),
        plain(strings.boss, ...NOTE[boss]),
        playable ? boss : "locked",
        playable,
        boss,
      );
      b.onclick = () => onPick(region, region.boss.id);
    },
  };
}
