import { chromium } from "playwright";
import { resolve } from "node:path";
import assert from "node:assert/strict";
const browser = await chromium.launch({ channel: "chrome" });
try {
  const p = await browser.newPage({ viewport: { width: 390, height: 844 } });
  p.setDefaultTimeout(4000);
  p.on("pageerror", console.error);
  await p.addInitScript(() => {
    Math.random = () => 0.01;
  });
  await p.goto(process.argv[2] || "file://" + resolve("docs/index.html"));
  const submit = async (v) => {
    await p.getByRole("textbox").fill(v);
    await p.getByRole("button").click();
  };
  await submit("Dolphin");
  await p.getByText("You win!").waitFor();
  await p.getByText("Play again").click();
  await p.evaluate(() => {
    Math.random = () => 0.99;
  });
  for (let i = 0; i < 4; i++) {
    if (i === 2 && process.env.CAPTURE)
      await p.screenshot({ path: "images/duel.png" });
    if (i === 2)
      await p.evaluate(() => {
        Math.random = () => 0.01;
      });
    await submit(["Shark", "Penguin", "Seal", "Lobster"][i]);
  }
  await p.getByText("You lose!").waitFor();
  assert(await p.getByText("AI guessed Blue whale!").isVisible());
  console.log("Win, replay and loss passed");
} finally {
  await browser.close();
}
