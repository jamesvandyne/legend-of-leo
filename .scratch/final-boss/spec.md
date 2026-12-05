# The Ink King (final boss)

The boss of The Last Place (さいごの場所). He spilled ink over the lantern and smudged all the words.

Designed with the user on 2026-12-05. Nothing is built or playtested.

## Character

- On screen: **The Ink King**, 墨の王 (すみのおう).
- An original sprite in the same style as the region bosses: a black ink blob with a brush-tip crest and a red band, pale yellow eyes, a wavy mouth, drips and flying drops. It needs a pale outline so it shows on a dark floor.
- Spooky, not frightening.

First sketch (`viewBox="0 0 10 10"`):

```svg
<svg viewBox="0 0 10 10"><path d="M4.1 2.9Q3.6 1.8 5.4 0.2Q5 1.3 5.9 1.8Q6.3 2.4 5.9 3Z" fill="#14121f"/><path d="M3.9 2.7h2.2v.6H3.9z" fill="#c8453a"/><path d="M0.4 9.7Q0.2 8.4 1.3 8Q0.9 3 5 3T8.7 8Q9.8 8.4 9.6 9.7Q8.6 9.2 7.8 9.7Q6.8 9 5.9 9.7Q5 9.1 4 9.7Q3 9 2.1 9.7Q1.3 9.2 0.4 9.7Z" fill="#14121f" stroke="#4a4668" stroke-width=".2"/><circle cx="9.2" cy="5.6" r=".35" fill="#14121f"/><circle cx="0.7" cy="4.4" r=".25" fill="#14121f"/><path d="M2.4 5.1l1.8.6v1.1H2.4zM7.6 5.1l-1.8.6v1.1h1.8z" fill="#fdf6dc"/><path d="M3.5 8Q4.2 7.5 5 8T6.5 8" stroke="#fdf6dc" stroke-width=".35" fill="none" stroke-linecap="round"/><path d="M2.3 4.6Q2.8 3.8 3.7 3.6" stroke="#8a86b0" stroke-width=".3" fill="none" stroke-linecap="round"/></svg>
```

## Fight

- 8 sword hits, which is what the existing rule gives a fifth boss.
- Boss board (6×5, 8 correct squares), waves alternating kanji and math, same monster speed.
- Four phases of 2 hits, in this order. Only one twist is active at a time.

| Phase | Hits | Twist | Boss tint |
|---|---|---|---|
| Forest | 1–2 | none | green |
| Volcano | 3–4 | burning answers | orange |
| Sea | 5–6 | deep water | teal |
| Ice | 7–8 | ice patches | pale blue |

- Finishing a phase relights one lantern pane.

## Losing

- **Try again** starts at the last phase reached, with full hearts.
- Stars and best time count only for a full run from phase 1.

## Ending

- The last hit washes the ink away and leaves a tiny, shy blot who made the mess because it couldn't read. Leo teaches it.

## Also settled

- The Last Place opens once all four region bosses are beaten.
- It is the boss alone, with no rooms before it.
- Beating him gives no extra heart, so the most stays 7.
- A run continued from a later phase can win and plays the ending, but saves no stars or time.
- The phase reached is remembered until the page is closed, and is not saved.

## Answered on 2026-12-05

- The Last Place is an ink-stained library.
- The music changes with each phase.
- After a win, a lit lantern shows under each grade button (the world map's 1–6 picker) that was selected for that win, so a child can collect one per grade. This needs the grades of each win saved.

- The ending is part of the win panel, and what it says is "You did it!". It plays on every win, and can be skipped after the first time.

## Still to design

- The wording of the intro and the phase changes (the twist hints are used for now).

## Tickets

1. `issues/01-fight-the-ink-king.md`: open The Last Place and fight him
2. `issues/02-four-phases.md`: a twist and tint for each phase (blocked by 01)
3. `issues/03-retry-from-phase.md`: losing keeps the phase reached (blocked by 02)
4. `issues/04-relight-the-lantern.md`: a lantern pane for each finished phase (blocked by 02)
5. `issues/05-shy-blot-ending.md`: the ending (needs info, blocked by 01)
6. `issues/06-art-and-music.md`: The Last Place's look and music (needs info, blocked by 01)
