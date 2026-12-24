# AR Campus Hunt (prototype)

Point a camera at the poster map, a 3D chest opens, and a clue unlocks. Runs in the browser; no app or ARCore needed.

## Try it on a laptop
1. Open `dist/index.html` in Chrome and click **Open camera**.
2. Show `dist/target.png` on your phone (or a print) and hold it up to the webcam.

## Try it on a phone
Phones only allow the camera on `https`. Put the `dist` folder online (Vercel, Netlify or GitHub Pages),
then open `/poster.html` from that address. Its QR code points to your page automatically. Print it or scan it from the screen.

## Change things
- Event name, clue, answer: `src/hunt-config.js`, then rebuild (or edit the copy in `dist` directly)
- 3D chest and confetti: `src/scene.js`
- Camera, tracking and screens: `src/main.js`, `src/index.html`
- Map: `python3 tools/make_target.py src/target.svg`, then `python3 tools/render_compile.py` (needs Python Playwright).
  A new map always needs a new `target.mind`.

Rebuild with `npm install`, then `npm run build`.

## Known limits
One stop only. The answer is checked in the browser, so players can read it; move that to a server.

Built with MindAR, Three.js and qrcode-generator.
