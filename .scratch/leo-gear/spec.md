# Leo's gear

Status: built on the `leo-gear` branch. Not playtested.

Leo trades kanji mastery for hats, clothes, swords and shields, then chooses which ones he uses. Looks and a working shop: `looks.html`.

## Decided with the user

- Gear comes **one piece at a time**, and the child picks which piece to get.
- Kanji mastery is **exchanged** for a piece.
- The child then **selects** which owned piece Leo uses.
- There are **four separate kinds**: hats, clothes, swords and shields. Any hat goes with any clothes, and no piece includes another (the clothes' picture shows no hat or shield).

- The **shop is one of the Village's empty buildings**.

## Chosen while building (shown to the user in the mockup)

- Each kanji mastered (★★★) at the Kanji School earns **one kanji coin**. Trading spends the coin, never the kanji's stars, since stars are never taken away.
- Coins are worked out, not saved: kanji mastered minus the price of owned pieces, never below 0. Kanji mastered before this feature count.
- Any piece can be bought in any order. All four pieces of a look cost the same each: Acorn 2, Knight 3, Ninja 4, Captain 5, Snow 6, Dragon 8, Samurai 10, Wizard 12, Brush 15, Lion 25. Everything costs 360; grade 1's 80 kanji buy exactly the first five looks.
- Tapping a piece tries it on. A button then trades for it, says how many more kanji to master, or makes Leo use it. A trade doesn't change what he uses.
- Starting gear is always owned, and "No hat" is the starting hat, so his shaggy hair can always show. Nothing can be sold back.
- Gear is for looks only: hearts, speed and the sword gauge don't change.
- The shop is the left cottage. Its page has a tab for each kind of gear, so Leo stays in view on a phone.
- Leo's gear shows everywhere he's drawn: rooms, end panels, the village and the ending. The app icon keeps today's Leo.
- Every sword's blade keeps the `blade` class so a charged sword still glows gold.
- Progress gets a new save version with the owned and used pieces. Older saves own and use only the starting gear.
