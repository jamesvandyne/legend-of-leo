// Draws a region of the world map: a path of room nodes ending in the boss.

import { inline } from "../text";
import { placeName, strings } from "../text/strings";
import { bossStatus, roomStatuses, type Region } from "../world";
import type { RoomRecord } from "../world/progress";
import { markHtml, NOTE, plain, type MapStatus } from "./marks";

export interface MapView {
  /** Draw a region's rooms and boss, with the stars won in each. */
  render(region: Region, cleared: readonly string[], records: Readonly<Record<string, RoomRecord>>): void;
}

/** A room's stars under its node, or nothing if it has none yet. */
function starsHtml(record: RoomRecord | undefined): string {
  if (!record) return "";
  const label = strings.starsLabel(record.stars);
  const marks = [1, 2, 3].map((n) => `<i${n <= record.stars ? ' class="on"' : ""}>★</i>`).join("");
  return `<span class="stars" role="img" aria-label="${plain(label)}">${marks}</span>`;
}

export function createMapView(
  { heading, list }: { heading: HTMLElement; list: HTMLElement },
  onPick: (region: Region, roomId: string) => void,
): MapView {
  function node(
    label: string,
    caption: string,
    ariaLabel: string,
    cls: string,
    enabled: boolean,
    status: MapStatus,
    record: RoomRecord | undefined,
  ) {
    const li = document.createElement("li");
    const b = document.createElement("button");
    b.className = `node ${cls}`;
    b.disabled = !enabled;
    b.innerHTML = `${label}${markHtml(status)}`;
    b.setAttribute("aria-label", ariaLabel);
    li.append(b);
    li.insertAdjacentHTML("beforeend", `<span>${caption}</span>${starsHtml(record)}`);
    list.append(li);
    return b;
  }

  return {
    render(region, cleared, records) {
      heading.innerHTML = inline(placeName(region.id));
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
          records[room.id],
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
        records[region.boss.id],
      );
      b.onclick = () => onPick(region, region.boss.id);
    },
  };
}
