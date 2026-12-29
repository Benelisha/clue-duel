# Clue Duel

[Play against the computer](https://benelisha.github.io/clue-duel/)

Guess the secret keyword before the AI does. You go first. For example, “I’m an animal” might lead you to try Shark. After a miss the AI takes a turn, then another clue appears if neither player solved it. Each round ends with a winner within four clues. The scoreboard lasts until reload.

<img src="images/duel.png" width="310" alt="Round two with three ocean animal clues and both players’ guesses">

## How it works

This standalone adaptation of Ask Doron keeps its Expo interface and animated SVG orb. The local deduction AI filters 32 cards by every visible clue, excludes both players’ misses and picks randomly among the remaining matches. It receives no secret answer. The last clue uniquely identifies each card. Guesses use normalized names and selected aliases, so try a name like NYC instead of a sentence. All cards are public in the browser bundle.

## Run locally

Use Node 24 and npm. No API keys or environment variables are required.

```sh
npm ci
npm run web
```

Run npm test for type and clue checks. Run npm run build to regenerate docs for GitHub Pages, then node smoke.mjs with Chrome installed for a deterministic win, replay and loss. Edit game.ts to add cards.
