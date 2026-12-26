# Next step: verify playlist JSON fetch only

## Current scope
Make a single GET request to `/vlc/requests/playlist.json` and log the parsed JSON in DevTools Console. Keep the visible sample playlist as-is. Do not render playlist response data, poll the playlist, or send VLC control commands.

## What we learned
- Open the app through the Vite dev server URL (`http://localhost:5173/`), not the separate static server on port `5500`. The `/vlc` proxy exists in Vite; the static server does not provide that proxy, which explains the earlier 404.
- The browser screenshot at `http://localhost:5173/vlc/requests/status.json` shows `200 OK`. That confirms the Vite `/vlc` proxy can reach the VLC HTTP interface for that endpoint. It does not yet verify the playlist endpoint; inspect the `playlist.json` request and console output.
- `script.js` in the current workspace calls `logVlcPlaylistJson()` once and does not call `refreshVlcStatus()` or start a status interval. The status function definition remains dormant and makes no request unless called.

## Verify
1. Use the page served by Vite on port 5173.
2. Hard-reload the page to load the current script.
3. In DevTools Network, select `playlist.json`; check the request URL, status, and Response/Preview.
4. In DevTools Console, confirm the parsed response appears once.
5. Confirm no new `status.json` requests are initiated by this page during the test. If they continue, inspect the request's Initiator and ensure the page is loading the latest `script.js` rather than a different or stale copy.

## After verification
Only after the playlist response is understood, decide together whether to take the next step. No rendering or control behavior is approved yet.
