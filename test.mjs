import { build, answer, cast } from "./game.ts";
import assert from "node:assert/strict";
const solves = [
  [3, "What does the negative show?"],
  [2, "What did you see in the mirror?"],
  [0, "What were his last words?"],
  [2, "What did the camera catch?"],
];
for (let k = 0; k < 4; k++) {
  const g = build(k);
  for (let i = 0; i < 4; i++) {
    const [where, saw, detail] = g.people[i].lines;
    assert.equal(answer(g, i, "Where were you?"), where);
    assert.equal(answer(g, i, "What did you see?"), saw);
    assert.notEqual(answer(g, i, "Tell me more", saw), detail);
    assert.equal(answer(g, i, "Why hate Hector?"), cast[i].motive);
    assert.equal(answer(g, i, "Are you the killer?"), cast[i].deny);
    assert.equal(
      answer(g, i, "What did you see?"),
      answer(build(k), i, "What did you see?"),
    );
  }
  const [i, q] = solves[k];
  assert.equal(answer(g, i, q), g.people[i].lines[2]);
  assert.ok(answer(g, i, q).includes(cast[k].n));
}
console.log("16 interview scripts and four decisive questions passed");
