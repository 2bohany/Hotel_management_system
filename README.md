<div align="center">
<img width="1200" height="475" alt="GHBanner" src="https://ai.google.dev/static/site-assets/images/share-ais-513315318.png" />
</div>

# Run and deploy your AI Studio app

This contains everything you need to run your app locally.

View your app in AI Studio: https://ai.studio/apps/05869408-591f-4505-8b3c-67764a028e18

## Run Locally

**Prerequisites:**  Node.js


1. Install dependencies:
   `npm install`
2. Set the `GEMINI_API_KEY` in [.env.local](.env.local) to your Gemini API key
3. Run the app:
   `npm run dev`

## Backend & Database

The backend is an Express server ([server.ts](server.ts)) backed by a SQLite database ([db.ts](db.ts), via `better-sqlite3`). Data lives in `data/hms.db` (or under the OS user-data directory when running as the desktop app) and is seeded with demo rooms/bookings on first run.

`better-sqlite3` is a native module compiled per-runtime, so plain Node (`npm run dev`/`npm start`) and Electron use different binary builds. The `predev`/`prestart`/`preelectron:*` scripts rebuild it automatically for whichever runtime you're about to use — just run the corresponding `npm run` command and it self-heals.

## Desktop App (Electron)

This app also runs as a native desktop application (Windows/macOS/Linux) using Electron. The Electron main process hosts the existing Express server (and SQLite database) in-process and loads it in a window; app data is stored under the OS user-data directory instead of the project folder.

- `npm run electron:dev` — launch the desktop app in development mode (Vite HMR enabled)
- `npm run electron:start` — build the app and launch it in production mode
- `npm run electron:pack` — build and package a distributable installer (dmg/nsis/AppImage) into `release/`
