# VLC API notes

## Vite proxy
The app is served through Vite on port 5173. Its `/vlc` proxy targets VLC at `http://localhost:8080` and removes the `/vlc` prefix. A static server on port 5500 does not provide this proxy.

## Status API
- Endpoint: `/requests/status.json` (through the app: `/vlc/requests/status.json`).
- Observed JSON includes `state`, `time`, `length`, `volume`, `currentplid`, and media information.
- The app now fetches status once immediately, then repeats at a configurable 1, 2, or 3 second interval (2 seconds by default). The selected interval is stored in local storage. A completion-scheduled timeout prevents overlapping recurring calls.
- The known fields `state`, `time`, `length`, `volume`, and media information drive the current UI.
- Observed volume write: `GET /requests/status.xml?command=volume&val=97` returned `200 OK`. VLC uses a raw integer scale of 0–512, where 256 is 100%; the UI slider spans 0–512 and displays percentage (`raw / 256 * 100`) while requests continue sending raw integers.
- Observed seek write: `GET /requests/status.xml?command=seek&val=42%` returned `200 OK`. `val` is a percentage string. The app derives it from slider position divided by media duration and rounds to a whole percent.

## Playlist display API
- Endpoint: `/requests/playlist_jstree.xml` (through the app: `/vlc/requests/playlist_jstree.xml`).
- Method: GET, fetched once at page load.
- Observed XML structure: `<root>` → root `<item>` → `<item name="Playlist">` containing track `<item>` children; a separate `Media Library` branch is present.
- Track attributes include IDs such as `plid_78`, `name`, `uri`, `duration`, and optional `current="current"`.
- The UI displays the `name`, excludes `Media Library`, and does not render or use local file URIs.

## Playlist click-to-play
- Verified from VLC's actual interface: GET `/requests/status.xml?command=pl_play&id=78` returned HTTP 200 and a status XML document.
- The response XML includes fields such as `<currentplid>`, `<state>`, `<time>`, and `<information>`.
- In the app, the `plid_` prefix is removed and the numeric ID is sent as the `id` query parameter. The response's `currentplid` drives the current-row highlight; an unexpected ID mismatch is logged to DevTools Console.
- Playlist row activation supports click, Enter, and Space. This is the only playback interaction currently wired up.

## Local playlist search
Search matches track names in the already-loaded list, case-insensitively. Filtering is entirely client-side and makes no additional VLC API calls. `Ctrl+K` (and `Cmd+K` on Mac) focuses/selects the search input.

## Transport controls
Observed in VLC's interface using GET requests to `status.xml`:
- `?command=pl_pause` returned HTTP 200; its response is the status XML document with fields including `state` and `currentplid`.
- `?command=pl_previous`
- `?command=pl_next`

The app sends these only after the corresponding user control is activated. It parses each command response to update the current track highlight; the `pl_pause` response also updates the play/pause icon. Separately, status.json refreshes on the user-configured 1/2/3 second cadence.

Shuffle toggle (documented VLC HTTP command; not yet verified on this user's instance):
- `GET /requests/status.xml?command=pl_random` toggles VLC random playback. The status API exposes a `random` state; the control reflects that state from status responses.
- The shuffle button is desktop-only (hidden at viewport widths up to 760px).

Fullscreen toggle, verified by the user:
- `GET /requests/status.xml?command=fullscreen` returned HTTP 200.
- The app calls this only from the fullscreen button or `F` shortcut. When returned XML has a `<fullscreen>` value, it informs the icon; otherwise the interface flips its local icon state after success.

## Explicitly not implemented
No playlist polling, database, or other transport/control commands have been added.
