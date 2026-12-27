# Progress and volume interaction layer

## Current state
- `/requests/status.json` is fetched immediately, then on the user-selected 1-, 2-, or 3-second cadence (2 seconds by default).
- Live status updates elapsed time, duration, progress fill, and VLC's raw volume value.
- The progress slider previews while moving and commits one seek command on release/change. Seek converts the selected time into a rounded percentage.
- The volume slider previews while moving and commits the raw integer value on release/change.
- Keyboard shortcuts: Left/Right seek by 5 seconds; Up/Down adjust volume by 5% of VLC's 0–256 range (about 13 raw units). Holding an arrow key repeats adjustments and groups each brief hold into one slider command after key repeat pauses.
- Arrow shortcuts work globally, including while playlist search is focused: Left/Right seek; Up/Down adjust volume. Ctrl/Alt/Meta+Arrow remains available for normal caret/browser navigation while the search field is focused.
- Polling responses do not move a slider thumb while that slider is being manipulated. After a command completes, one status fetch reconciles the display.
- `currentplid` from each status response updates the highlighted playlist row as playback advances.
- The icon-only playlist-toolbar button refreshes status, clears active search filters if needed, scrolls to the latest current item, and returns horizontal playlist scroll to the left edge without refetching the playlist.
- Search highlights every matching substring in visible playlist rows. Any printable key typed outside another input starts search immediately; P/N/F/Space and arrow shortcuts keep their transport meanings.
- Ctrl/Cmd+X clears the search field and restores the full playlist. A visible × clear button appears whenever the search has text, regardless of focus.

## Verified VLC requests

| Control | Method and path/query | Response |
|---|---|---|
| Seek | `GET /requests/status.xml?command=seek&val=42%` | `200 OK` |
| Volume | `GET /requests/status.xml?command=volume&val=97` | `200 OK` |

The app routes requests through `/vlc/requests/status.xml` and uses URL query encoding. Seek values are percentage strings; volume values are integer raw VLC units.

## Verification checklist
- [ ] Confirm the current-row highlight follows changing `currentplid` during polling and transport commands.
- [ ] Search a partial track name and confirm matching characters are highlighted.
- [ ] Type a normal key outside the field and confirm it focuses/appends to search; Ctrl/Cmd+X clears it; existing shortcuts still work.
- [ ] Drag and keyboard-adjust seek; verify the request's `val` matches the selected progress percentage.
- [ ] Drag and keyboard-adjust volume; verify the request's `val` matches the selected raw volume integer.
- [ ] Status refreshes during a drag do not move the active thumb unexpectedly.
- [ ] Existing polling cadence choices (1/2/3 seconds, default 2) still work.
- [ ] No extra polling loops or overlapping status requests are introduced.
