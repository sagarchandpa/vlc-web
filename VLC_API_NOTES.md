# VLC API notes

## Verified on the user's VLC instance

### Status JSON

- Endpoint: `http://localhost:8080/requests/status.json`

- Observed format: JSON object, including `state`, `time`, `length`, `volume`, `currentplid`, and `information.category.meta.filename`.

- The current app reads it through the Vite proxy at `/vlc/requests/status.json`.

### Playlist JSON

- Endpoint: `http://localhost:8080/requests/playlist.json`

- Method: GET when opened as a URL in the browser; the app uses `fetch()` with GET defaults.

- Observed format: nested JSON tree. Nodes contain fields such as `type`, `name`, `id`, and `children`; media leaves have `type: "leaf"`, `duration`, and `uri`. The current media leaf may have `current: "current"`.

- The `uri` values are local `file:///...` paths. Do not expose or use them for playback in this first test.

- Current experiment: make one request through `/vlc/requests/playlist.json` and log the parsed JSON object to the browser console. No playlist parsing, rendering, or commands are performed.

### VLC web interface playlist request

- `controllers.js` initializes jsTree with `requests/playlist_jstree.xml` and an XML data plugin. That endpoint returns nested XML `<item>` elements with `id`, `name`, `uri`, `duration`, and optional `current="current"` attributes.

- `updateStatus()` polls `requests/status.xml` and refreshes jsTree when the current playlist item cannot be found.

- Clicking a playlist row sends `command=pl_play&id=...` to `requests/status.xml`; that is separate from fetching playlist data and is not implemented here.

## Important distinction

The reference VLC page uses `playlist_jstree.xml` for its tree. VLC also responds to `playlist.json`, which is the format being tested in the current step. We will inspect its console output before deciding what to implement next.

## Current implementation update: read-only XML playlist display

The user provided the actual response from `/vlc/requests/playlist_jstree.xml`. Its structure is `<root>` → root `<item>` → `<item name="Playlist">` containing direct track `<item>` children; a separate `<item name="Media Library">` is present. Track attributes include `id`, `name`, `uri`, `duration`, and optional `current="current"`.

The web app now fetches the XML endpoint once when the page loads, parses it, and displays the direct URI-bearing items under the `Playlist` folder by their `name` attribute. The `Media Library` branch is excluded. The `current="current"` entry is highlighted. XML `uri` values (local file paths) are not rendered or used. Rows have no click handlers; there is no playlist polling and no VLC control request.
