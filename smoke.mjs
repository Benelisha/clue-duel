import { chromium } from "playwright";
import { resolve } from "node:path";
import assert from "node:assert/strict";
const browser = await chromium.launch({ channel: "chrome" });
try {
  const p = await browser.newPage({ viewport: { width: 390, height: 844 } });
  p.setDefaultTimeout(7000);
  p.on("pageerror", console.error);
  await p.addInitScript(() => (Math.random = () => 0.01));
  await p.goto(process.argv[2] || "file://" + resolve("docs/index.html"));
  const click = (name) => p.getByRole("button", { name }).first().click();
  await p.getByRole("textbox").waitFor();
  await p.waitForFunction(() =>
    [...document.images].every((x) => x.naturalWidth > 0),
  );
  if (process.env.CAPTURE) await p.screenshot({ path: "images/mystery.png" });
  await click(/Pip/);
  await p.getByRole("textbox").fill("Show me the negative");
  await click("Send");
  await p.getByText(/red glasses/).waitFor();
  await click(/Basil/);
  assert.equal(await p.getByText(/red glasses/).count(), 0);
  await p.reload();
  await click(/Pip/);
  await p.getByText(/red glasses/).waitFor();
  for (const [suspect, outcome] of [
    ["Mabel", "You win!"],
    ["Dot", "You lose!"],
  ]) {
    await click(/Accuse/);
    await p
      .getByRole("dialog")
      .getByRole("button", { name: new RegExp(suspect) })
      .click();
    await click("Confirm accusation");
    await p.getByText(outcome).waitFor();
    await p.getByRole("dialog").getByText("New case").click();
  }
  console.log(
    "Portraits, interviews, reload, both verdicts and restart passed",
  );
} finally {
  await browser.close();
}
