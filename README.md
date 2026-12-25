# Campus Hunt

AR treasure hunts for student events, played in the browser. Early development; the plan is in `CLAUDE.md`.

## Run it locally
Needs Node 24 and Docker Desktop (running).

```sh
npm install
cp apps/api/.env.example apps/api/.env
npm run db:up
npm run db:migrate
npm run db:seed
```

Then run `npm run dev:api` and `npm run dev:web` in two terminals and open http://localhost:5173.

- `npm run lint` and `npm test` are the checks CI runs. Tests use the seeded local database.
- `npm run test:e2e -w @campus-hunt/web` tests the AR page with a fake camera. It needs Chrome and a fresh `npm run build`.
- http://localhost:5173/?preview shows the 3D chest without a camera.
- `npm run build` then `npm start` runs it as in production, at http://localhost:3000.
