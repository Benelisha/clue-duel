import { readFile, writeFile } from "node:fs/promises";
// Relative assets work both at localhost / and under the Pages repository path.
const file = "docs/index.html";
const html = (await readFile(file, "utf8"))
  .replaceAll('"/_expo/', '"./_expo/')
  .replace(
    /<title>.*?<\/title>/,
    "<title>S.S. Alibi · A Clue Duel mystery</title>",
  )
  .replace(
    "</head>",
    '<link rel="icon" href="./icon.svg"><meta name="theme-color" content="#141b20"></head>',
  );
await writeFile(file, html);
await writeFile("docs/.nojekyll", "");
