import { deck, match, guess } from "./game.ts";
import assert from "node:assert/strict";
for (const card of deck) {
  for (const word of [card.name, ...card.aliases])
    assert.equal(match(" THE " + word.toUpperCase() + "!"), card.name);
  const used = [];
  for (let i = 1; i <= 4; i++) {
    const clues = card.clues.slice(0, i);
    const choice = guess(clues, used);
    assert(!used.includes(choice));
    assert.deepEqual(
      deck.find((c) => c.name === choice).clues.slice(0, i),
      clues,
    );
    if (i === 4) assert.equal(choice, card.name);
    if (choice !== card.name) used.push(choice);
  }
}
console.log(deck.length, "cards passed");
import { ask } from "./game.ts";
for (const secret of deck) {
  let pool = deck;
  for (let turn = 1; ; turn++) {
    assert(turn <= 7);
    const q = ask(pool);
    if (q.name === secret.name) break;
    pool = q.yes.includes(secret) ? q.yes : q.no;
  }
}
