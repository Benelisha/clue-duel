# Clue Duel · S.S. Alibi

[Board the ship](https://benelisha.github.io/clue-duel/)

Eight passengers. Four in the room. One accusation. Interview the four suspects, trace the previous 24 hours and decide whose story falls apart.

<img src="images/voyage.png" width="350" alt="The Silent Bid aboard S.S. Alibi with four illustrated suspects and an interview box">

## Try an interview

Ask “Where were you at 19:30?” Then try “Who was with you?” and “Can you prove it?” Compare the answers in a second chat. Ask about the passenger manifest, floor plan, receipts and unusual objects. If someone changes their story, try “I don’t believe you” followed by “Tell me more.”

Use 24-hour ship time or AM/PM. Times refer to the most recent occurrence in the day ending at the murder. The game uses hourly memories and more precise events in the last hour. The round and conversations stay in session storage when available. Reload to resume or make an accusation and select New case to play again.

## Behind the scenes

[The knowledge file](knowledge.ts) contains twelve opening scenes, eight passenger profiles, twelve shared encounters, six witness clues, personal challenges, prior transactions and shipboard activities. [The engine](game.ts) picks a case before play, then reconstructs the same 192 hourly records from its saved choices. Some cases pair two interviewees for an earlier encounter. An earlier meeting alone never clears a suspect.

The game combines authored dialogue and local phrase matching. It uses no live language model. Different rounds can share lines, and unusual questions can get a redirect. The web bundle contains spoilers. ImageGen supplied the portraits. See the [writing brief](AUTHORING.md).

## Development

Use Node 24 and npm. No keys required.

```sh
npm ci
npm run web
npm test
npm run build
node smoke.mjs
```

The test suite simulates 1,200 cases including hourly questions, matching witness accounts and culprit identification. The browser test requires Chrome. GitHub Pages serves docs from main. Rebuild after changing scripts, styles or portraits.
