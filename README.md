# Clue Duel

[Play against the computer](https://benelisha.github.io/clue-duel/)

Pick a secret subject and give the AI six questions to identify it. For Tiger, answer Yes to “Is it an animal?” and No to “Does it live in the ocean?” Each response fills a tile. Green means Yes and gold means No. The score lasts until reload.

<img src="images/duel.png" width="310" alt="The AI guesses Tiger after three yes or no questions">

## How it works

The local opponent filters 32 subjects using your responses. Only the referee compares direct guesses with your secret. You can enter up to 250 characters. Custom subjects outside the deck and its aliases always stump the opponent. The full deck is in game.ts.

Select the original guessing duel to race the computer to a keyword across four clues. You guess first. After each miss the computer picks a remaining candidate that fits the revealed clues.

## Run locally

Use Node 24 and npm. No API keys or environment variables are required.

```sh
npm ci
npm run web
```

Run npm test for type and clue checks. Run npm run build to regenerate docs for GitHub Pages, then node smoke.mjs with Chrome installed for a deterministic win, replay and loss. Edit game.ts to add cards.
