# Clue Duel · Death by Duck

[Play the mystery](https://benelisha.github.io/clue-duel/)

A judge, a six-second blackout and a very heavy trophy. Interview four suspects in separate chats. Ask “What did you see?” and follow up on a detail in their answer. You get one accusation.

<img src="images/mystery.png" width="350" alt="The Grand Plume case file and four illustrated suspects above Mabel’s chat">

## How it works

One random culprit selects a complete timeline before the first interview. The four timelines contain 16 character scripts. Each character has a motive, a secret, an alibi and evidence. The case and chat history survive a reload in the same browser tab when session storage is available.

The [dialogue prompt](AUTHORING.md) describes the AI-assisted writing process. ImageGen supplied the portraits. At play time the web app uses local keyword and phrase matching with a limited follow-up context. Unrecognized questions get an in-character redirect. All scripts are public in the bundle, so inspecting the code can spoil the solution.

## Development

Use Node 24 and npm. No keys or environment variables required.

```sh
npm ci
npm run web
npm test
npm run build
node smoke.mjs
```

The Chrome smoke test uses the exported site. GitHub Pages serves docs from main. Run the build after changing scripts, styles or portraits.
