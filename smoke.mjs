import { chromium } from "playwright";
import { resolve } from "node:path";
import assert from "node:assert/strict";
import { build, draw } from "./game.ts";
const browser = await chromium.launch({ channel: "chrome" });
try {
  const p = await browser.newPage({ viewport: { width: 390, height: 844 } });
  p.setDefaultTimeout(10000);
  p.on("pageerror", console.error);
  const seed = +process.env.SEED || 0.71;
  await p.addInitScript((n) => {
    Math.random = () => n;
  }, seed);
  await p.goto(process.argv[2] || "file://" + resolve("docs/index.html"));
  const click = (name) =>
    p.getByRole("button", { name, exact: true }).first().click();
  const field = p.getByRole("textbox");
  const send = async (text) => {
    await field.fill(text);
    await click("Send");
  };
  const fresh = async () => {
    await field.waitFor();
    await p.waitForFunction(
      () =>
        document.images.length >= 5 &&
        [...document.images].every((x) => x.naturalWidth > 0),
    );
    assert.equal(await p.locator("nav button").count(), 4);
  };
  await fresh();
  const g = build(draw(() => seed));
  await p.getByText(g.scene.title, { exact: true }).waitFor();
  if (process.env.CAPTURE) await p.screenshot({ path: "images/voyage.png" });
  await click("Case file");
  await click("Back to interviews");
  await send("Where were you at 6:12 AM?");
  await send("Can you prove it?");
  await send("Who else is on the ship?");
  await p.getByText(/At roll call/).waitFor();
  await p.locator("nav button").nth(g.s.w).click();
  await send(g.method);
  await p
    .locator("article")
    .last()
    .getByText(new RegExp(g.cast[g.s.k].n))
    .waitFor();
  await p.reload();
  await fresh();
  await p.locator("nav button").nth(g.s.w).click();
  assert(
    (await p.locator("article").last().innerText()).includes(g.cast[g.s.k].n),
  );
  for (const [suspect, outcome] of [
    [g.s.k, "You win!"],
    [(g.s.k + 1) % 4, "You lose!"],
  ]) {
    const title = await p.locator("h1").innerText();
    await click("Accuse →");
    await p.locator(".line").nth(suspect).click();
    await click("Confirm accusation");
    await p.getByText(outcome).waitFor();
    await p.getByRole("dialog").getByText("New case").click();
    await fresh();
    assert.notEqual(await p.locator("h1").innerText(), title);
  }
  console.log(
    "Four portraits, case file, interviews, reload, verdicts and fresh openings passed",
  );
} finally {
  await browser.close();
}
