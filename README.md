# Eye Exercise

A browser-only instructor for eye, jaw and hand exercises. No backend, login or database.

## Run it

Needs Node.js 22.12 or newer.

    npm install
    npm run dev

Open the address it prints (usually http://localhost:5173) and allow the camera.
An internet connection is needed to download the tracking models and the font.

## Test on a phone, or publish it

The camera works only on `localhost` or HTTPS, so opening `http://<your-computer-ip>:5173`
on a phone will not start it. Run `npm run build` and upload the `dist` folder to any
HTTPS static host (for example Netlify, Vercel or GitHub Pages). For a sub-folder such as
GitHub Pages project sites, build with `npm run build -- --base=/your-repo/`.

## Where to change things

| To change | File |
|---|---|
| Rounds, timings, instructions | `src/exercises.js` |
| How strict the scoring is | `src/scoring.js` |
| Colours and layout | `src/styles.css` |
| Footer text and contact | `src/components/Footer.jsx` |

`npm test` checks the scoring and report logic.

## Check with a real camera

1. Eye: look to your left when asked. If it scores only when you look right, set
   `SWAP_GAZE = true` in `src/scoring.js`.
2. Jaw and hands: try each step. If a correct movement scores low, adjust the numbers in
   `src/scoring.js`.
3. Try glasses, dim light and a phone.

The score is a movement match score, not a medical measurement.
