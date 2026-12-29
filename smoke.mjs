import { chromium } from "playwright";
import { resolve } from "node:path";
import assert from "node:assert/strict";
const browser = await chromium.launch({ channel: "chrome" });
try {
  const p = await browser.newPage({ viewport: { width: 390, height: 844 } });
  p.setDefaultTimeout(9000);
  await p.addInitScript(() => {
    Math.random = () => 0.01;
  });
  await p.goto(process.argv[2] || "file://" + resolve("docs/index.html"));
  const click = (name) => p.getByRole("button", { name, exact: true }).click();
  const field = p.getByRole("textbox");
  await field.fill("x".repeat(260));
  assert.equal((await field.inputValue()).length, 250);
  await field.fill("Tiger");
  await click("Let AI guess");
  for (const v of ["Yes", "No", "Yes", "Yes"]) {
    assert.equal(await field.count(), 0);
    assert.equal(await p.getByRole("button").count(), 2);
    if (process.env.CAPTURE && (await p.getByText("Is it a big cat?").count()))
      await p.screenshot({ path: "images/duel.png" });
    await click(v);
  }
  await p.getByText("You lose!").waitFor();
  await click("Play again");
  await field.fill("Mars");
  await click("Let AI guess");
  for (let i = 0; i < 6; i++) await click("No");
  await p.getByText("You win!").waitFor();
  await click("Play again");
  await click("Play the original guessing duel");
  await field.fill("Dolphin");
  await click("Guess");
  await p.getByText("You win!").waitFor();
  console.log("Both modes passed");
} finally {
  await browser.close();
}
