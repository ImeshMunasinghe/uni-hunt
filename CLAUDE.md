# Campus Hunt (working title)

## The idea
A web app that lets student clubs run AR treasure hunts at events.

- **Organiser:** creates a hunt, adds stops with clues, prints posters.
- **Player:** scans a QR code once to join, then keeps one page open for the whole hunt. Points the camera at each poster, sees a 3D object come out, solves the clue and gets the next stop. No app install, no account.
- **Everyone:** watches a live leaderboard.

General no-code AR builders already exist. Our angle is the **game for events**: teams, clues, leaderboard, and posters that are ready to print.

**Goal:** a solo portfolio project, used at one real campus event, with real numbers to show for it.

## What makes it fun
- **The clue is in the 3D object**, not on the paper. For example, a symbol on the side of the chest or inside the lid, so players must step sideways. Not on the back: that faces the wall, and tracking stops when the camera can't see the picture. The fallback shows the same object in a drag-to-rotate viewer.
- **Shared finale:** each stop gives one piece of a final code. All pieces open the last chest.
- **Hints cost time**, so nobody gets stuck and teams have a real choice.
- **Scoring:** most stops cleared, then lowest time including hint penalties.

## How to work with me
- I'm a university student and I must be able to explain this code in interviews.
- Work on one milestone at a time. Before coding, give a short plan and wait for my OK.
- Explain important decisions in simple language, with the trade-off.
- Leave parts marked **[ME]** for me to write first. Guide and review; don't write them unless I ask.
- Stop at the end of each milestone so I can test on a real device.
- Write the least code that solves the whole problem. Prefer built-in features over packages, and don't build for later. Never cut validation, error handling, security, accessibility or tests to save lines.
- Keep it simple. Don't add libraries or features that aren't in this plan without asking.

## Stack
| Part | Choice |
|---|---|
| Web | React, TypeScript, Vite |
| AR | MindAR image tracking, Three.js |
| API | NestJS, TypeScript |
| Database | PostgreSQL with Prisma |
| Live updates | Server-Sent Events |
| Tests | Vitest, Playwright |
| Hosting | Vercel Hobby (free) for the web app and API together, Neon (free, Singapore) for the database |

Structure: `apps/web`, `apps/api`, `packages/shared` (shared types), `prototype/` (reference only).

- **One address:** `vercel.json` sends `/api/*` to NestJS and everything else to the React files, so login cookies work in Safari. Locally, `npm start` makes NestJS serve both.
- **Vercel limits:** the API runs as short-lived functions. Don't keep state in memory or on disk: rate limits and live updates must go through the database, and uploaded images need separate storage (choose in M5). Each connection ends after 300 seconds, so Server-Sent Events must cope with reconnecting. Hobby is for non-commercial use, and Vercel's services feature is in beta.
- **Why not Render:** it asked for a card even for the free plan.
- **Migrations:** run `npm run db:deploy` against Neon by hand before deploying a schema change.
- **Versions:** TypeScript stays on 6.0 (typescript-eslint doesn't support 7 yet) and Prisma on 7 (there was no matching Prisma 8 client). Use Node 24.

## Existing prototype
`prototype/` is a tested one-stop demo in plain JavaScript. Reuse its ideas:
- `src/scene.js`: chest, star and confetti animation
- `src/main.js`: camera start, error messages, found/lost handling
- `tools/`: draws the map and compiles it into a `.mind` tracking file

## Technical facts we already learned
- Use **image tracking, not WebXR**. iPhone Safari has no WebXR by default, and image tracking doesn't need ARCore.
- Pin `mind-ar@1.2.5` with `three@0.160.0`. MindAR imports `sRGBEncoding`, which newer Three.js versions no longer have.
- `.npmrc` turns install scripts off, because MindAR pulls in a native `canvas` package that the browser build never uses.
- MindAR's `stop()` crashes while it is still starting, leaves its worker and 3D memory behind, and never reports a failed `.mind` download. `apps/web/src/ar.ts` handles all three.
- MindAR assumes a 45 degree vertical camera view, which made the chest look squashed on phones. `correctLens` in `ar.ts` uses 65 degrees across the long side instead. Browsers don't reveal the real value.
- When bundling MindAR with esbuild, mark `util` and `fs` as external and install the `buffer` package. Vite 8 handles `util` and `fs` itself; it still needs `buffer`.
- My test phone is an Android without ARCore. Borrow an iPhone for checks; until then say "not tested on iPhone".
- The camera works only on `https` or `localhost`. Testing on a phone needs a deployed preview or an https tunnel.
- The AR bundle is about 2.7 MB with its tracking file. Load it only on the scan page, after the player taps "Open camera".
- Tracking images need many corners, high contrast and no repeated patterns. Flat, simple logos track badly.
- Changing an image always means recompiling its `.mind` file. Compiling works in the browser.
- Browser tests can use a fake camera through Chrome's `--use-file-for-fake-video-capture` flag with a clip of the poster. One JPEG frame saved as `.mjpeg` is enough (`apps/web/e2e/poster.mjpeg`).
- On my Android the poster is found in a few seconds, tracks steadily, and is lost beyond about 45 degrees to the side. Clues must be readable within that.
- Open `/?preview` to see the chest without a camera.

## Data model (starting point)
- **Organiser:** id, email, passwordHash
- **Event:** id, organiserId, name, slug, status (draft / live / ended), startsAt, endsAt
- **Stop:** id, eventId, publicCode, title, clue, acceptedAnswers (list, server only), hint, finalePiece, locationHint, fallbackCode, sceneType, targetImageUrl, mindFileUrl
- **Team:** id, eventId, name, joinCode (teammates join with it from their own phones), sessionTokenHash, penaltySeconds, route (ordered stop ids), currentIndex, startedAt, finishedAt
- Add each table and column in the milestone that first needs it.
- **Attempt:** id, teamId, stopId, correct, createdAt
- **ScanEvent:** id, teamId, stopId, type (page_open / camera_ok / target_found / fallback_used), createdAt

## Rules that must hold
1. Answers never reach the browser. The server checks them.
2. The server decides a team's current stop. Never trust the browser's progress.
3. Teams are spread evenly across starting stops. Orders may repeat when there are many teams.
4. Answer attempts are rate-limited per team.
5. Every stop has a **non-AR fallback**, so a weak phone never blocks a player. It is unlocked by a short code printed on the poster.
6. Collect only a team name from players. No phone numbers, emails or names.
7. The organiser can rename or hide a team, because team names go on a big screen.
8. Organisers are invite-only and can edit only their own hunts.

Photos of a QR code can still be shared. Rules 2-4 make that less useful but can't stop it completely, so don't claim they do.

## Milestones

### M0: Setup
Create the repo, web app, API, database and shared types. Add linting and a CI check.
**Done when:** the web page shows data from the API, locally and on a deployed https link.

### M1: AR in React
Start by checking that the prototype tracks on my Android. Then move its scan experience into a React page.
- **[ME]** Rebuild the scene and animation from `scene.js`, with a clue you can only see in 3D
- Clean up the camera and 3D scene properly when leaving the page
- Clear messages for a blocked, missing or busy camera

**Done when:** it works on my laptop webcam and Android, plus one check on a borrowed iPhone.

### M2: Playable hunt
Three stops and a finale from seed data, with team join, clue, hint, answer check and next stop.
- **[ME]** Route assignment and the answer-check endpoint, with tests
- Progress survives a page refresh
- Non-AR fallback

**Done when:** two teams finish the same hunt in different orders.

### Playtest
5-10 friends, three printed posters, one borrowed iPhone. Film it.
**Done when:** I know what was fun and what was confusing, and have fixed the worst problems.

### M3: Leaderboard and analytics
Live leaderboard for a big screen. Show scans per stop, drop-off points, busiest times and fallback rate. Start asking clubs about a real event.
**Done when:** a finished stop appears on the leaderboard within 2 seconds.

### M4: Organiser dashboard
Login, create and edit events and stops, choose a 3D scene and the symbol or text on it, preview.
**Done when:** I can create a hunt without touching the code or database.

### M5: Posters and trackability checker
- Upload an image, compile it in the browser and store the `.mind` file
- **[ME]** Score how well the image will track, using its feature points (the prototype map has 41 and 24 points at its two tracking scales, so use that as a "good" reference, and test a few bad images too)
- Offer a detailed border when the score is low
- Print-ready A4 poster with the QR code and image

**Done when:** a weak logo gets a low score, and its bordered version tracks visibly better.

### M6: Real event
- Load test with simulated teams on the free hosting, and test on weak Wi-Fi
- Run one real event

**Done when:** I have real numbers (teams, scans, completion rate, AR success rate), a 60-second demo video and a README with an architecture diagram.

## Not in the first version
Payments, native apps, floor-placed AR, a custom 3D model uploader, chat, AI features.

## Status
M0 is done (24 Dec 2026): live at https://uni-hunt.vercel.app and checked on my Android phone. Pushing to main redeploys it.
M1 in progress: the scan page, cleanup, preview, chest with a side clue, and fake-camera tests are built. Camera, tracking and cleanup work on my Android. Left: check the finished chest on my Android and laptop webcam, and one borrowed iPhone. Claude wrote `chest.ts` at my request, so I still need to be able to explain it.
