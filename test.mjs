import { draw, build, elapsed, ask } from "./game.ts";
import { scenes, crew, methods, meetings } from "./knowledge.ts";
import assert from "node:assert/strict";
let seed = 25;
const rng = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const samples = new Set(),
  pairs = new Set(),
  replies = new Set(),
  roles = new Set(),
  starts = new Set();
for (let n = 0; n < 1200; n++) {
  const s = draw(rng),
    g = build(s);
  const { cast, file } = g;
  const next = draw(() => 0.5, s.scene, s.time, cast[s.k].id, s.weapon, s.ids);
  assert.notEqual(next.scene, s.scene);
  assert.notEqual(next.time, s.time);
  assert.notEqual(next.weapon, s.weapon);
  assert.notEqual(next.ids[next.k], cast[s.k].id);
  assert(next.ids.some((id) => !s.ids.includes(id)));
  assert.equal(new Set(cast).size, 4);
  assert.equal(file.length, 8);
  assert.equal(new Set([s.k, s.w, s.t, s.b]).size, 4);
  assert.equal(elapsed(g, g.time), 0);
  assert.equal(elapsed(g, "12:00 am"), s.time);
  assert.equal(elapsed(g, "12 pm"), (s.time + 720) % 1440);
  assert.equal(elapsed(g, "7:30 PM"), (s.time + 1440 - 1170) % 1440);
  assert.equal(elapsed(g, "3 hours ago"), 180);
  assert.equal(
    ask(g, s.w, g.method).a,
    file[cast[s.w].id].heading.replace(/, $/, ". ") + file[cast[s.w].id].detail,
  );
  assert(ask(g, s.w, g.method).a.includes(cast[s.k].n));
  assert(ask(g, s.t, "What residue?").a.includes(cast[s.k].trace));
  assert(ask(g, s.b, "What was on the slip?").a.includes(cast[s.k].sound));
  assert(g.ending.includes(cast[s.k].n));
  assert.equal(file.filter((x) => x.partner).length, s.link ? 2 : 0);
  if (s.link) pairs.add(s.meeting);
  starts.add(s.scene);
  roles.add(s.method);
  for (const f of file) {
    assert.equal(f.timeline.length, 24);
    if (f.partner) assert.equal(file[f.partner.id].partner, f.c);
  }
  for (let i = 0; i < 4; i++) {
    const f = file[cast[i].id];
    assert(
      ask(g, i, "Who else is on the ship?", { h: 4, topic: "time" }).a.includes(
        "At roll call",
      ),
    );
    const clerk = ask(
      g,
      i,
      "Where was " +
        g.clerk.n +
        " at " +
        g.tag(60 * g.incidentHour + 20).slice(0, 5) +
        "?",
    );
    assert(clerk.a.includes(g.shop));
    assert(
      ask(g, i, "Who is in cabin " + (201 + cast[s.k].id) + "?").a.includes(
        cast[s.k].n,
      ),
    );
    if (f.partner) {
      assert(ask(g, i, "Who was with you?").a.includes(f.partner.n));
      assert(ask(g, i, f.partner.n).a.includes(g.meeting.place));
    }
    for (let h = 0; h < 24; h++) {
      const question =
        "Where were you at " + g.tag(h * 60 + 30).slice(0, 5) + "?";
      const r = ask(g, i, question);
      assert.equal(r.h, h, question);
      const proof = ask(g, i, "Can you prove it?", r);
      assert.equal(proof.h, h);
      assert(!/undefined|NaN|@/.test(r.a + proof.a));
      replies.add(r.a.split(" · ").at(-1));
    }
    const denial = ask(g, i, "Your story doesn't add up");
    assert.equal(ask(g, i, "Tell me more", denial).topic, "pressure");
    const a = ask(g, i, "What did you see?");
    assert.equal(ask(g, i, "Tell me more", a).topic, "hint");
    assert.equal(ask(g, i, "Your motive?").topic, "motive");
  }
  samples.add([s.scene, s.weapon, cast[s.k].id, s.method].join("/"));
}
assert.equal(pairs.size, meetings.length);
assert.equal(roles.size, methods.length);
assert.equal(starts.size, scenes.length);
console.log(
  "1200 cases passed;",
  samples.size,
  "distinct scene/weapon/killer/method combinations;",
  replies.size,
  "distinct hourly responses excluding boundary labels",
);
