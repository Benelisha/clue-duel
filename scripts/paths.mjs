import { readFile, writeFile } from "node:fs/promises";
// Relative assets work both at localhost / and under the Pages repository path.
const file = "docs/index.html";
const html = (await readFile(file, "utf8"))
  .replaceAll('"/_expo/', '"./_expo/')
  .replace(
    /<title>.*?<\/title>/,
    "<title>Clue Duel · Who am I?</title>",
  )
  .replace(
    "</head>",
    '<link rel="icon" href="./icon.svg"><meta name="theme-color" content="#090910"></head>',
  );
await writeFile(file, html);
await writeFile("docs/.nojekyll", "");
